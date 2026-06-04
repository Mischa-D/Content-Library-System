use crate::AppState;
use crate::db::errors::StorageError;
use crate::db::models::{Item, NewItem};
use crate::db::repository::Storage;
use crate::metadata_fetcher::MetadataFetcher;
use chrono::{DateTime, NaiveDateTime, Utc};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::sync::Arc;
use tauri::State;
use url::Url;

#[derive(Debug, Serialize, Deserialize)]
pub struct ItemFilterDto {
    pub collection_id: Option<i64>,
    pub tags: Vec<String>,
    pub search: Option<String>,
    pub page: u32,
    pub page_size: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ItemDto {
    pub id: i64,
    pub url: String,
    pub title: String,
    pub media_type: String,
    pub preview_image_id: Option<String>,
    pub tags: Vec<TagDto>,
    pub collections: Vec<CollectionSummaryDto>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct TagDto {
    pub id: i64,
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CollectionDto {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
    pub item_count: usize,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CollectionSummaryDto {
    pub id: i64,
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(tag = "type", content = "message")]
pub enum ServiceError {
    NotFound,
    Validation(String),
    Storage(String),
    Metadata(String),
    Internal(String),
}

impl From<StorageError> for ServiceError {
    fn from(error: StorageError) -> Self {
        match error {
            StorageError::NotFound => ServiceError::NotFound,
            StorageError::Duplicate => ServiceError::Validation("duplicate_url".to_string()),
            StorageError::InvalidReference => {
                ServiceError::Validation("invalid_reference".to_string())
            }
            StorageError::InvalidAsset(message) => ServiceError::Metadata(message),
            StorageError::IoError(message) => ServiceError::Internal(message),
            StorageError::Database(db_error) => {
                ServiceError::Storage(format!("Database error: {}", db_error))
            }
        }
    }
}

impl From<sqlx::Error> for ServiceError {
    fn from(error: sqlx::Error) -> Self {
        ServiceError::Storage(format!("Database error: {}", error))
    }
}

fn normalize_tag_values(tags: Vec<String>) -> Vec<String> {
    let mut seen = HashSet::new();
    let mut normalized = Vec::new();

    for tag in tags {
        let trimmed = tag.trim();
        if trimmed.is_empty() {
            continue;
        }

        let key = trimmed.to_lowercase();
        if seen.insert(key) {
            normalized.push(trimmed.to_string());
        }
    }

    normalized
}

fn parse_created_at(value: &str) -> Result<DateTime<Utc>, ServiceError> {
    NaiveDateTime::parse_from_str(value, "%Y-%m-%d %H:%M:%S")
        .map(|naive| DateTime::from_naive_utc_and_offset(naive, Utc))
        .or_else(|_| DateTime::parse_from_rfc3339(value).map(|dt| dt.with_timezone(&Utc)))
        .map_err(|err| ServiceError::Internal(format!("Invalid date format: {}", err)))
}

async fn item_to_dto(storage: &Storage, item: Item) -> Result<ItemDto, ServiceError> {
    let (tags, collections) = tokio::try_join!(
        storage.get_item_tags(item.id),
        storage.get_item_collections(item.id)
    )?;

    let created_at = parse_created_at(&item.created_at)?;

    Ok(ItemDto {
        id: item.id,
        url: item.url,
        title: item.title,
        media_type: item.media_type,
        preview_image_id: item.preview_asset_id.map(|id| id.to_string()),
        tags: tags
            .into_iter()
            .map(|tag| TagDto {
                id: tag.id,
                name: tag.name,
            })
            .collect(),
        collections: collections
            .into_iter()
            .map(|collection| CollectionSummaryDto {
                id: collection.id,
                name: collection.name,
            })
            .collect(),
        created_at,
    })
}

async fn create_tags_for_item(
    storage: &Storage,
    item_id: i64,
    tags: Vec<String>,
) -> Result<(), ServiceError> {
    let normalized_tags = normalize_tag_values(tags);
    for tag_name in normalized_tags {
        let tag = storage.find_or_create_tag(&tag_name).await?;
        storage.assign_tag(item_id, tag.id).await?;
    }
    Ok(())
}

async fn process_preview_image(
    storage: &Storage,
    asset_manager: Arc<crate::storage::AssetManager>,
    image_url: &str,
) -> Result<Option<i64>, ServiceError> {
    let fetcher = MetadataFetcher::new();
    let mime_type = match fetcher.get_image_mime_type(image_url).await {
        Ok(mime) => mime,
        Err(_) => return Ok(None),
    };

    let image_data = match fetcher.download_image(image_url).await {
        Ok(data) => data,
        Err(_) => return Ok(None),
    };

    let content_hash = crate::storage::AssetManager::hash_bytes(&image_data);
    if let Some(existing_asset) = storage.find_asset_by_hash(&content_hash).await? {
        return Ok(Some(existing_asset.id));
    }

    let storage_path = crate::storage::AssetManager::derive_storage_path(&content_hash);
    asset_manager
        .store_asset(&content_hash, &image_data)
        .await
        .map_err(|e| ServiceError::Internal(format!("Failed to store asset: {}", e)))?;

    let asset = storage
        .create_asset(
            content_hash,
            mime_type,
            None,
            None,
            image_data.len() as i64,
            storage_path,
        )
        .await?;

    Ok(Some(asset.id))
}

#[tauri::command]
pub async fn add_item_manual(
    url: String,
    tags: Vec<String>,
    collections: Vec<i64>,
    state: State<'_, AppState>,
) -> Result<ItemDto, ServiceError> {
    let url = url.trim();
    let parsed_url = Url::parse(url).map_err(|_| ServiceError::Validation("invalid_url".into()))?;
    let scheme = parsed_url.scheme();
    if scheme != "http" && scheme != "https" {
        return Err(ServiceError::Validation("invalid_url".into()));
    }

    let metadata_fetcher = MetadataFetcher::new();
    let mut title = url.to_string();
    let mut preview_asset_id = None;

    if let Ok(metadata) = metadata_fetcher.fetch_metadata(url).await {
        if let Some(t) = metadata
            .title
            .map(|t| t.trim().to_string())
            .filter(|t| !t.is_empty())
        {
            title = t;
        }

        if let Some(image_url) = metadata.preview_image_url
            && let Ok(asset_id) =
                process_preview_image(&state.storage, Arc::clone(&state.asset_manager), &image_url)
                    .await
        {
            preview_asset_id = asset_id;
        };
    }

    let item = state
        .storage
        .add_item(NewItem {
            url: url.to_string(),
            title,
            media_type: "".to_string(), // TODO: needs to be provided by user (expects "comic", "image", "vidoe" or similar)
            source: parsed_url.host_str().unwrap_or("").to_string(),
            preview_asset_id,
        })
        .await
        .map_err(|error| match error {
            StorageError::Duplicate => ServiceError::Validation("duplicate_url".into()),
            other => ServiceError::from(other),
        })?;

    create_tags_for_item(&state.storage, item.id, tags).await?;

    for collection_id in collections {
        if !state
            .storage
            .collection_exists(collection_id)
            .await
            .map_err(ServiceError::from)?
        {
            return Err(ServiceError::Validation(format!(
                "Collection {} does not exist",
                collection_id
            )));
        }
        state
            .storage
            .add_to_collection(item.id, collection_id, None)
            .await?;
    }

    item_to_dto(&state.storage, item).await
}

#[tauri::command]
pub async fn remove_item(item_id: i64, state: State<'_, AppState>) -> Result<(), ServiceError> {
    state
        .storage
        .delete_item(item_id)
        .await
        .map_err(ServiceError::from)
}

#[tauri::command]
pub async fn get_collections(
    state: State<'_, AppState>,
) -> Result<Vec<CollectionDto>, ServiceError> {
    let collections = state.storage.get_collections_with_counts().await?;
    Ok(collections
        .into_iter()
        .map(|(collection, item_count)| CollectionDto {
            id: collection.id,
            name: collection.name,
            description: collection.description,
            item_count: item_count as usize,
        })
        .collect())
}

#[tauri::command]
pub async fn get_items(
    filter: ItemFilterDto,
    state: State<'_, AppState>,
) -> Result<Vec<ItemDto>, ServiceError> {
    let page = filter.page;
    let page_size = match filter.page_size {
        0 => 50,
        size => size.min(200),
    };
    let offset = (page as i64).saturating_mul(page_size as i64);
    let tags = normalize_tag_values(filter.tags);
    let search = filter.search.filter(|s| !s.trim().is_empty());

    let items = state
        .storage
        .query_items(
            filter.collection_id,
            tags,
            search.as_deref(),
            offset,
            page_size as i64,
        )
        .await?;

    let mut dtos = Vec::with_capacity(items.len());
    for item in items {
        dtos.push(item_to_dto(&state.storage, item).await?);
    }

    Ok(dtos)
}

#[tauri::command]
pub async fn search_items(
    query: String,
    limit: Option<u32>,
    state: State<'_, AppState>,
) -> Result<Vec<ItemDto>, ServiceError> {
    let query = query.trim();
    if query.is_empty() {
        return Ok(Vec::new());
    }

    let limit = limit.unwrap_or(50).clamp(1, 200) as i64;
    let items = state.storage.search_items(query, limit).await?;

    let mut dtos = Vec::with_capacity(items.len());
    for item in items {
        dtos.push(item_to_dto(&state.storage, item).await?);
    }

    Ok(dtos)
}

#[tauri::command]
pub async fn update_tags(
    item_id: i64,
    tags: Vec<String>,
    state: State<'_, AppState>,
) -> Result<ItemDto, ServiceError> {
    state
        .storage
        .get_item(item_id)
        .await
        .map_err(ServiceError::from)?;
    state.storage.clear_item_tags(item_id).await?;
    create_tags_for_item(&state.storage, item_id, tags).await?;

    let item = state.storage.get_item(item_id).await?;
    item_to_dto(&state.storage, item).await
}

#[tauri::command]
pub async fn create_collection(
    name: String,
    state: State<'_, AppState>,
) -> Result<CollectionDto, ServiceError> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err(ServiceError::Validation(
            "Collection name cannot be empty".into(),
        ));
    }
    if trimmed.len() > 100 {
        return Err(ServiceError::Validation(
            "Collection name must be 100 characters or fewer".into(),
        ));
    }

    let collection = state
        .storage
        .create_collection(trimmed.to_string(), None)
        .await
        .map_err(|error| match error {
            StorageError::Duplicate => {
                ServiceError::Validation("Collection name already exists".into())
            }
            other => ServiceError::from(other),
        })?;

    Ok(CollectionDto {
        id: collection.id,
        name: collection.name,
        description: collection.description,
        item_count: 0,
    })
}

#[tauri::command]
pub async fn delete_collection(
    collection_id: i64,
    state: State<'_, AppState>,
) -> Result<(), ServiceError> {
    state
        .storage
        .delete_collection(collection_id)
        .await
        .map_err(ServiceError::from)
}
