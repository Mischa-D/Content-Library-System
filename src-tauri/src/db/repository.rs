use std::sync::Arc;

use crate::db::connection::DbPool;
use crate::db::errors::{StorageError, StorageResult};
use crate::db::models::{Asset, Collection, Item, NewItem, Tag, WithTotal};
use crate::storage::AssetManager;
use sqlx::{QueryBuilder, Sqlite};

#[derive(Debug, sqlx::FromRow)]
struct CollectionWithCount {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
    pub item_count: i64,
}

pub struct Storage {
    pool: Arc<DbPool>,
    asset_manager: Arc<AssetManager>,
}

impl Storage {
    pub fn new(pool: Arc<DbPool>, asset_manager: Arc<AssetManager>) -> Self {
        Self {
            pool,
            asset_manager,
        }
    }

    fn is_unique_constraint_error(error: &sqlx::Error) -> bool {
        matches!(error, sqlx::Error::Database(db_err) if db_err.code().as_deref() == Some("2067"))
    }

    pub async fn add_item(&self, item: NewItem) -> StorageResult<Item> {
        if item.url.trim().is_empty() {
            return Err(StorageError::InvalidReference);
        }

        let mut tx = self.pool.begin().await?;
        let result = sqlx::query(
            r#"
            INSERT INTO items (url, title, media_type, source, preview_asset_id)
            VALUES (?, ?, ?, ?, ?);
            "#,
        )
        .bind(&item.url)
        .bind(&item.title)
        .bind(&item.media_type)
        .bind(&item.source)
        .bind(&item.preview_asset_id)
        .execute(&mut *tx)
        .await
        .map_err(|err| {
            if Self::is_unique_constraint_error(&err) {
                StorageError::Duplicate
            } else {
                err.into()
            }
        })?;

        let item_id = result.last_insert_rowid();
        let inserted_item = sqlx::query_as::<_, Item>(
            r#"
            SELECT id, url, title, media_type, source, created_at, preview_asset_id
            FROM items
            WHERE id = ?;
            "#,
        )
        .bind(item_id)
        .fetch_one(&mut *tx)
        .await?;

        tx.commit().await?;

        Ok(inserted_item)
    }

    pub async fn delete_item(&self, item_id: i64) -> StorageResult<()> {
        let mut tx = self.pool.begin().await?;

        // Get the item to check for preview_asset_id
        let item = sqlx::query_as::<_, Item>(
            r#"
            SELECT id, url, title, media_type, source, created_at, preview_asset_id
            FROM items
            WHERE id = ?;
            "#,
        )
        .bind(item_id)
        .fetch_optional(&mut *tx)
        .await?
        .ok_or(StorageError::NotFound)?;

        // Delete the item
        let result = sqlx::query("DELETE FROM items WHERE id = ?;")
            .bind(item_id)
            .execute(&mut *tx)
            .await?;

        if result.rows_affected() == 0 {
            return Err(StorageError::NotFound);
        }

        tx.commit().await?;

        // After successful deletion, handle asset cleanup
        if let Some(asset_id) = item.preview_asset_id {
            let _ = self.cleanup_asset_if_unused(asset_id).await;
        }

        Ok(())
    }

    pub async fn assign_tag(&self, item_id: i64, tag_id: i64) -> StorageResult<()> {
        //  this should be handled automatically be foreign key constraints, maybe check
        // if !self.item_exists(item_id).await? || !self.tag_exists(tag_id).await? {
        //     return Err(StorageError::InvalidReference);
        // }

        sqlx::query(
            r#"
            INSERT OR IGNORE INTO item_tags (item_id, tag_id)
            VALUES (?, ?);
            "#,
        )
        .bind(item_id)
        .bind(tag_id)
        .execute(&*self.pool)
        .await?;

        Ok(())
    }

    pub async fn remove_tag(&self, item_id: i64, tag_id: i64) -> StorageResult<()> {
        if !self.item_exists(item_id).await? || !self.tag_exists(tag_id).await? {
            return Err(StorageError::InvalidReference);
        }

        let result = sqlx::query("DELETE FROM item_tags WHERE item_id = ? AND tag_id = ?;")
            .bind(item_id)
            .bind(tag_id)
            .execute(&*self.pool)
            .await?;

        if result.rows_affected() == 0 {
            return Err(StorageError::NotFound);
        }

        Ok(())
    }

    pub async fn create_collection(
        &self,
        name: String,
        description: Option<String>,
    ) -> StorageResult<Collection> {
        // TODO: if there will be external access to the db (from an extension), sanitize name and other user input
        let name = name.trim();
        if name.is_empty() {
            return Err(StorageError::InvalidReference);
        }

        if self.collection_name_exists(name).await? {
            return Err(StorageError::Duplicate);
        }

        let mut tx = self.pool.begin().await?;
        let result = sqlx::query(
            r#"
            INSERT INTO collections (name, description)
            VALUES (?, ?);
            "#,
        )
        .bind(name)
        .bind(&description)
        .execute(&mut *tx)
        .await?;

        let collection_id = result.last_insert_rowid();
        let collection = sqlx::query_as::<_, Collection>(
            r#"
            SELECT id, name, description
            FROM collections
            WHERE id = ?;
            "#,
        )
        .bind(collection_id)
        .fetch_one(&mut *tx)
        .await?;

        tx.commit().await?;
        Ok(collection)
    }

    pub async fn delete_collection(&self, collection_id: i64) -> StorageResult<()> {
        let mut tx = self.pool.begin().await?;

        let result = sqlx::query("DELETE FROM collections WHERE id = ?;")
            .bind(collection_id)
            .execute(&mut *tx)
            .await?;

        if result.rows_affected() == 0 {
            return Err(StorageError::NotFound);
        }

        tx.commit().await?;
        Ok(())
    }

    pub async fn add_to_collection(
        &self,
        item_id: i64,
        collection_id: i64,
        position: Option<i32>,
    ) -> StorageResult<()> {
        sqlx::query(
            r#"
            INSERT OR IGNORE INTO collection_items (collection_id, item_id, position)
            VALUES (?, ?, ?);
            "#,
        )
        .bind(collection_id)
        .bind(item_id)
        .bind(position)
        .execute(&*self.pool)
        .await?;

        Ok(())
    }

    pub async fn remove_from_collection(
        &self,
        item_id: i64,
        collection_id: i64,
    ) -> StorageResult<()> {
        if !self.item_exists(item_id).await? || !self.collection_exists(collection_id).await? {
            return Err(StorageError::InvalidReference);
        }

        sqlx::query("DELETE FROM collection_items WHERE collection_id = ? AND item_id = ?;")
            .bind(collection_id)
            .bind(item_id)
            .execute(&*self.pool)
            .await?;

        Ok(())
    }

    // TODO: more complex tag queries (like multiple tags, tag exclusion, etc.)
    pub async fn query_items_by_tag(&self, tag_id: i64) -> StorageResult<Vec<Item>> {
        let items = sqlx::query_as::<_, Item>(
            r#"
            SELECT i.id, i.url, i.title, i.media_type, i.source, i.created_at, i.preview_asset_id
            FROM items i
            JOIN item_tags it ON i.id = it.item_id
            WHERE it.tag_id = ?
            ORDER BY i.created_at DESC;
            "#,
        )
        .bind(tag_id)
        .fetch_all(&*self.pool)
        .await?;

        Ok(items)
    }

    pub async fn query_collection_items(&self, collection_id: i64) -> StorageResult<Vec<Item>> {
        let items = sqlx::query_as::<_, Item>(
            r#"
            SELECT i.id, i.url, i.title, i.media_type, i.source, i.created_at, i.preview_asset_id
            FROM items i
            JOIN collection_items ci ON i.id = ci.item_id
            WHERE ci.collection_id = ?
            ORDER BY ci.position ASC, i.created_at DESC;
            "#,
        )
        .bind(collection_id)
        .fetch_all(&*self.pool)
        .await?;

        Ok(items)
    }

    pub async fn get_item(&self, item_id: i64) -> StorageResult<Item> {
        let item = sqlx::query_as::<_, Item>(
            r#"
            SELECT id, url, title, media_type, source, created_at, preview_asset_id
            FROM items
            WHERE id = ?;
            "#,
        )
        .bind(item_id)
        .fetch_optional(&*self.pool)
        .await?;

        item.ok_or(StorageError::NotFound)
    }

    pub async fn get_items_paginated(&self, offset: i64, limit: i64) -> StorageResult<Vec<Item>> {
        let offset = offset.max(0);
        let limit = if limit <= 0 { 50 } else { limit };

        let items = sqlx::query_as::<_, Item>(
            r#"
            SELECT id, url, title, media_type, source, created_at, preview_asset_id
            FROM items
            ORDER BY created_at DESC
            LIMIT ?
            OFFSET ?;
            "#,
        )
        .bind(limit)
        .bind(offset)
        .fetch_all(&*self.pool)
        .await?;

        Ok(items)
    }

    pub async fn search_items(&self, query: &str, limit: i64) -> StorageResult<Vec<Item>> {
        let query = query.trim();
        if query.is_empty() {
            return Ok(Vec::new());
        }

        let pattern = format!("%{}%", query.to_lowercase());
        let items = sqlx::query_as::<_, Item>(
            r#"
            SELECT DISTINCT i.id, i.url, i.title, i.media_type, i.source, i.created_at, i.preview_asset_id
            FROM items i
            LEFT JOIN item_tags it ON i.id = it.item_id
            LEFT JOIN tags t ON t.id = it.tag_id
            WHERE LOWER(i.title) LIKE ?
               OR LOWER(i.url) LIKE ?
               OR LOWER(t.name) LIKE ?
            ORDER BY i.created_at DESC
            LIMIT ?;
            "#,
        )
        .bind(&pattern)
        .bind(&pattern)
        .bind(&pattern)
        .bind(limit)
        .fetch_all(&*self.pool)
        .await?;

        Ok(items)
    }

    pub async fn get_item_tags(&self, item_id: i64) -> StorageResult<Vec<Tag>> {
        if !self.item_exists(item_id).await? {
            return Err(StorageError::NotFound);
        }

        let tags = sqlx::query_as::<_, Tag>(
            r#"
            SELECT t.id, t.name
            FROM tags t
            JOIN item_tags it ON t.id = it.tag_id
            WHERE it.item_id = ?
            ORDER BY t.name ASC;
            "#,
        )
        .bind(item_id)
        .fetch_all(&*self.pool)
        .await?;

        Ok(tags)
    }

    pub async fn get_collections_with_counts(
        &self,
        search: Option<&str>,
    ) -> StorageResult<Vec<(Collection, i64)>> {
        let mut builder = QueryBuilder::<Sqlite>::new(
            "SELECT c.id, c.name, c.description, COUNT(ci.item_id) AS item_count \
            FROM collections c \
            LEFT JOIN collection_items ci ON c.id = ci.collection_id \
            ",
        );

        if let Some(search) = search {
            let pattern = format!("%{}%", search.to_lowercase());

            builder
                .push("WHERE LOWER(c.name) LIKE ")
                .push_bind(pattern)
                .push(" ");
        }

        builder.push(
            "GROUP BY c.id \
            ORDER BY c.name ASC",
        );

        let rows = builder
            .build_query_as::<CollectionWithCount>()
            .fetch_all(&*self.pool)
            .await?;

        Ok(rows
            .into_iter()
            .map(|row| {
                (
                    Collection {
                        id: row.id,
                        name: row.name,
                        description: row.description,
                    },
                    row.item_count,
                )
            })
            .collect())
    }

    pub async fn query_items(
        &self,
        collection_id: Option<i64>,
        tag_names: Vec<String>,
        search: Option<&str>,
        offset: i64,
        limit: i64,
    ) -> StorageResult<Vec<WithTotal<Item>>> {
        let mut builder = QueryBuilder::<Sqlite>::new(
            "SELECT i.id, i.url, i.title, i.media_type, i.source, i.created_at, i.preview_asset_id, COUNT(*) OVER() AS total FROM items i \
             LEFT JOIN collection_items ci ON i.id = ci.item_id \
             LEFT JOIN item_tags it ON i.id = it.item_id \
             LEFT JOIN tags t ON t.id = it.tag_id \
             WHERE 1=1 ",
        );

        if let Some(collection_id) = collection_id {
            builder
                .push("AND ci.collection_id = ")
                .push_bind(collection_id)
                .push(" ");
        }

        if let Some(search) = search {
            let pattern = format!("%{}%", search.to_lowercase());
            builder
                .push("AND (LOWER(i.title) LIKE ")
                .push_bind(pattern.clone())
                .push(" OR LOWER(i.url) LIKE ")
                .push_bind(pattern.clone())
                .push(" OR LOWER(t.name) LIKE ")
                .push_bind(pattern)
                .push(") ");
        }

        if !tag_names.is_empty() {
            builder.push("AND LOWER(t.name) IN (");
            for (index, tag_name) in tag_names.iter().enumerate() {
                if index > 0 {
                    builder.push(", ");
                }
                builder.push_bind(tag_name.to_lowercase());
            }
            builder.push(") ");
        }

        builder.push("GROUP BY i.id ");

        if !tag_names.is_empty() {
            builder
                .push("HAVING COUNT(DISTINCT LOWER(t.name)) >= ")
                .push_bind(tag_names.len() as i64)
                .push(" ");
        }

        builder
            .push("ORDER BY i.created_at DESC ")
            .push("LIMIT ")
            .push_bind(limit)
            .push(" OFFSET ")
            .push_bind(offset);

        let items = builder
            .build_query_as::<WithTotal<Item>>()
            .fetch_all(&*self.pool)
            .await?;
        Ok(items)
    }

    pub async fn get_item_collections(&self, item_id: i64) -> StorageResult<Vec<Collection>> {
        let collections = sqlx::query_as::<_, Collection>(
            r#"
            SELECT c.id, c.name, c.description
            FROM collections c
            JOIN collection_items ci ON c.id = ci.collection_id
            WHERE ci.item_id = ?
            ORDER BY c.name ASC;
            "#,
        )
        .bind(item_id)
        .fetch_all(&*self.pool)
        .await?;

        Ok(collections)
    }

    pub async fn find_tag_by_name_insensitive(&self, name: &str) -> StorageResult<Option<Tag>> {
        let tag = sqlx::query_as::<_, Tag>(
            r#"
            SELECT id, name
            FROM tags
            WHERE LOWER(name) = LOWER(?)
            LIMIT 1;
            "#,
        )
        .bind(name)
        .fetch_optional(&*self.pool)
        .await?;

        Ok(tag)
    }

    pub async fn search_tags_paginated(
        &self,
        search: Option<&str>,
        offset: i64,
        limit: i64,
    ) -> StorageResult<Vec<WithTotal<Tag>>> {
        let mut builder = QueryBuilder::<Sqlite>::new(
            "
            SELECT id, name, COUNT (*) OVER() AS total \
            FROM tags \
        ",
        );

        if let Some(search) = search {
            let pattern = format!("%{}%", search.to_lowercase());
            builder
                .push("WHERE name LIKE ")
                .push_bind(pattern)
                .push(" ");
        }

        builder
            .push(" LIMIT ")
            .push_bind(limit)
            .push(" OFFSET ")
            .push_bind(offset);

        let tags = builder
            .build_query_as::<WithTotal<Tag>>()
            .fetch_all(&*self.pool)
            .await?;

        Ok(tags)
    }

    pub async fn create_tag(&self, name: &str) -> StorageResult<Tag> {
        let mut tx = self.pool.begin().await?;
        let result = sqlx::query(
            r#"
            INSERT INTO tags (name)
            VALUES (?);
            "#,
        )
        .bind(name)
        .execute(&mut *tx)
        .await;

        let tag_id = match result {
            Ok(result) => result.last_insert_rowid(),
            Err(err) => {
                if Self::is_unique_constraint_error(&err) {
                    return Err(StorageError::Duplicate);
                }
                return Err(err.into());
            }
        };

        let tag = sqlx::query_as::<_, Tag>(
            r#"
            SELECT id, name
            FROM tags
            WHERE id = ?;
            "#,
        )
        .bind(tag_id)
        .fetch_one(&mut *tx)
        .await?;

        tx.commit().await?;
        Ok(tag)
    }

    pub async fn find_or_create_tag(&self, name: &str) -> StorageResult<Tag> {
        let normalized = name.trim();
        if let Some(tag) = self.find_tag_by_name_insensitive(normalized).await? {
            return Ok(tag);
        }

        match self.create_tag(normalized).await {
            Ok(tag) => Ok(tag),
            Err(StorageError::Duplicate) => self
                .find_tag_by_name_insensitive(normalized)
                .await?
                .ok_or(StorageError::Duplicate),
            Err(err) => Err(err),
        }
    }

    pub async fn clear_item_tags(&self, item_id: i64) -> StorageResult<()> {
        sqlx::query("DELETE FROM item_tags WHERE item_id = ?;")
            .bind(item_id)
            .execute(&*self.pool)
            .await?;
        Ok(())
    }

    pub async fn collection_exists(&self, collection_id: i64) -> Result<bool, sqlx::Error> {
        let exists: Option<i64> = sqlx::query_scalar("SELECT 1 FROM collections WHERE id = ?;")
            .bind(collection_id)
            .fetch_optional(&*self.pool)
            .await?;
        Ok(exists.is_some())
    }

    async fn item_exists(&self, item_id: i64) -> Result<bool, sqlx::Error> {
        let exists: Option<i64> = sqlx::query_scalar("SELECT 1 FROM items WHERE id = ?;")
            .bind(item_id)
            .fetch_optional(&*self.pool)
            .await?;
        Ok(exists.is_some())
    }

    async fn tag_exists(&self, tag_id: i64) -> Result<bool, sqlx::Error> {
        let exists: Option<i64> = sqlx::query_scalar("SELECT 1 FROM tags WHERE id = ?;")
            .bind(tag_id)
            .fetch_optional(&*self.pool)
            .await?;
        Ok(exists.is_some())
    }

    async fn collection_name_exists(&self, name: &str) -> Result<bool, sqlx::Error> {
        let exists: Option<i64> =
            sqlx::query_scalar("SELECT 1 FROM collections WHERE LOWER(name) = LOWER(?);")
                .bind(name)
                .fetch_optional(&*self.pool)
                .await?;
        Ok(exists.is_some())
    }

    // Asset Management Methods

    pub async fn create_asset(
        &self,
        content_hash: String,
        mime_type: String,
        width: Option<u32>,
        height: Option<u32>,
        file_size_bytes: i64,
        storage_path: String,
    ) -> StorageResult<Asset> {
        let result = sqlx::query(
            r#"
            INSERT INTO assets (content_hash, mime_type, width, height, file_size_bytes, storage_path)
            VALUES (?, ?, ?, ?, ?, ?);
            "#,
        )
        .bind(&content_hash)
        .bind(&mime_type)
        .bind(width)
        .bind(height)
        .bind(file_size_bytes)
        .bind(&storage_path)
        .execute(&*self.pool)
        .await?;

        let asset_id = result.last_insert_rowid();
        let asset = sqlx::query_as::<_, Asset>(
            r#"
            SELECT id, content_hash, mime_type, width, height, file_size_bytes, storage_path, created_at
            FROM assets
            WHERE id = ?;
            "#,
        )
        .bind(asset_id)
        .fetch_one(&*self.pool)
        .await?;

        Ok(asset)
    }

    pub async fn find_asset_by_hash(&self, content_hash: &str) -> StorageResult<Option<Asset>> {
        let asset = sqlx::query_as::<_, Asset>(
            r#"
            SELECT id, content_hash, mime_type, width, height, file_size_bytes, storage_path, created_at
            FROM assets
            WHERE content_hash = ?;
            "#,
        )
        .bind(content_hash)
        .fetch_optional(&*self.pool)
        .await?;

        Ok(asset)
    }

    pub async fn get_asset(&self, asset_id: i64) -> StorageResult<Asset> {
        let asset = sqlx::query_as::<_, Asset>(
            r#"
            SELECT id, content_hash, mime_type, width, height, file_size_bytes, storage_path, created_at
            FROM assets
            WHERE id = ?;
            "#,
        )
        .bind(asset_id)
        .fetch_optional(&*self.pool)
        .await?;

        asset.ok_or(StorageError::NotFound)
    }

    pub async fn count_asset_references(&self, asset_id: i64) -> StorageResult<i64> {
        let count: i64 = sqlx::query_scalar(
            r#"
            SELECT COUNT(*)
            FROM items
            WHERE preview_asset_id = ?;
            "#,
        )
        .bind(asset_id)
        .fetch_one(&*self.pool)
        .await?;

        Ok(count)
    }

    async fn cleanup_asset_if_unused(&self, asset_id: i64) -> StorageResult<()> {
        let count = self.count_asset_references(asset_id).await?;

        if count == 0 {
            // Get the asset to get its storage_path
            if let Ok(asset) = self.get_asset(asset_id).await {
                self.delete_asset(asset).await?;
            }
        }

        Ok(())
    }

    pub async fn delete_asset_by_id(&self, asset_id: i64) -> StorageResult<()> {
        let asset = self.get_asset(asset_id).await?;

        return self.delete_asset(asset).await;
    }

    pub async fn delete_asset(&self, asset: Asset) -> StorageResult<()> {
        // Delete from database
        sqlx::query("DELETE FROM assets WHERE id = ?;")
            .bind(asset.id)
            .execute(&*self.pool)
            .await?;

        // Delete file from disk
        self.asset_manager.delete_asset(&asset.storage_path).await?;

        Ok(())
    }

    pub async fn cleanup_orphan_assets(&self) -> StorageResult<usize> {
        let orphan_assets: Vec<Asset> = sqlx::query_as(
            r#"
            SELECT id, content_hash, mime_type, width, height, file_size_bytes, storage_path, created_at
            FROM assets
            WHERE id NOT IN (
                SELECT preview_asset_id
                FROM items
                WHERE preview_asset_id IS NOT NULL
            );
            "#,
        )
        .fetch_all(&*self.pool)
        .await?;

        let count = orphan_assets.len();

        for asset in orphan_assets {
            self.delete_asset(asset).await?;
        }

        Ok(count)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::migrations::run_migrations;
    use sqlx::sqlite::SqlitePoolOptions;
    use std::path::PathBuf;

    async fn test_storage() -> Storage {
        let pool = SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .expect("Failed to create in-memory pool");

        run_migrations(&pool)
            .await
            .expect("Failed to run migrations");

        let asset_manager = Arc::new(AssetManager::new(PathBuf::from("/tmp/test_assets")));
        Storage::new(Arc::new(pool), asset_manager)
    }

    #[tokio::test]
    async fn add_item_returns_inserted_record() {
        let storage = test_storage().await;
        let item = storage
            .add_item(NewItem {
                url: "https://example.com".into(),
                title: "Example".into(),
                media_type: "image".into(),
                source: "test".into(),
                preview_asset_id: None,
            })
            .await
            .expect("Failed to add item");

        assert_eq!(item.url, "https://example.com");
        assert_eq!(item.title, "Example");
        assert_eq!(item.media_type, "image");
        assert_eq!(item.source, "test");
        assert!(item.id > 0);
    }
}
