use crate::AppState;
use crate::db::errors::StorageError;
use crate::db::models::{Item, NewItem, WithTotal};
use crate::db::repository::Storage;
use crate::service::metadata_fetcher::MetadataFetcher;
use crate::service::pagination::{Page, Paginated};
use serde::{Deserialize, Serialize};
use specta::Type;
use std::collections::HashSet;
use std::sync::Arc;
use tauri::State;
use url::Url;

#[derive(Debug, Type, Serialize, Deserialize)]
pub struct ItemFilterDto {
    pub collection_id: Option<i32>,
    pub tags: Vec<String>,
    pub search: Option<String>,
}

#[derive(Debug, Type, Serialize, Deserialize)]
pub struct ItemDto {
    pub id: i32,
    pub url: String,
    pub title: String,
    pub media_type: String,
    pub preview_image_id: Option<String>,
    pub tags: Vec<TagDto>,
    pub collections: Vec<CollectionSummaryDto>,
    pub created_at: String,
}

#[derive(Debug, Type, Serialize, Deserialize)]
pub struct TagDto {
    pub id: i32,
    pub name: String,
}

#[derive(Debug, Type, Serialize, Deserialize)]
pub struct CollectionDto {
    pub id: i32,
    pub name: String,
    pub description: Option<String>,
    pub item_count: i32,
}

#[derive(Debug, Type, Serialize, Deserialize)]
pub struct CollectionSummaryDto {
    pub id: i32,
    pub name: String,
}

#[derive(Debug, Type, Serialize, Deserialize)]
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

fn convert_id(value: i64) -> Result<i32, ServiceError> {
    i32::try_from(value).map_err(|_| ServiceError::Internal("ID value exceeds 32-bit range".into()))
}

fn get_total<T>(entries: &Vec<WithTotal<T>>) -> u32 {
   entries.first().map(|t| t.total).unwrap_or(0) as u32
}

async fn item_to_dto(storage: &Storage, item: Item) -> Result<ItemDto, ServiceError> {
    let (tags, collections) = tokio::try_join!(
        storage.get_item_tags(item.id),
        storage.get_item_collections(item.id)
    )?;

    let tags = tags
        .into_iter()
        .map(|tag| {
            Ok(TagDto {
                id: convert_id(tag.id)?,
                name: tag.name,
            })
        })
        .collect::<Result<Vec<_>, ServiceError>>()?;

    let collections = collections
        .into_iter()
        .map(|collection| {
            Ok(CollectionSummaryDto {
                id: convert_id(collection.id)?,
                name: collection.name,
            })
        })
        .collect::<Result<Vec<_>, ServiceError>>()?;

    Ok(ItemDto {
        id: convert_id(item.id)?,
        url: item.url,
        title: item.title,
        media_type: item.media_type,
        preview_image_id: item.preview_asset_id.map(|id| id.to_string()),
        tags,
        collections,
        created_at: item.created_at,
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
#[specta::specta]
/// Adds an item while automatically fetching metadata for it. Tags are referenced by name and created on demand.
pub async fn add_item_manual(
    url: String,
    tags: Vec<String>,
    collections: Vec<i32>,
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
        let collection_id = collection_id as i64;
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
#[specta::specta]
pub async fn remove_item(item_id: i32, state: State<'_, AppState>) -> Result<(), ServiceError> {
    state
        .storage
        .delete_item(item_id as i64)
        .await
        .map_err(ServiceError::from)
}

#[tauri::command]
#[specta::specta]
pub async fn get_collections(
    search: Option<String>,
    state: State<'_, AppState>,
) -> Result<Vec<CollectionDto>, ServiceError> {
    let search = search.filter(|s| !s.trim().is_empty());

    let collections = state
        .storage
        .get_collections_with_counts(search.as_deref())
        .await?;
    collections
        .into_iter()
        .map(|(collection, item_count)| {
            Ok(CollectionDto {
                id: convert_id(collection.id)?,
                name: collection.name,
                description: collection.description,
                item_count: convert_id(item_count)?,
            })
        })
        .collect()
}

#[tauri::command]
#[specta::specta]
pub async fn get_items(
    filter: Paginated<ItemFilterDto>,
    state: State<'_, AppState>,
) -> Result<Page<ItemDto>, ServiceError> {
    let limit = filter.pagination.limit.unwrap_or(50).clamp(1, 200) as i64;
    let offset = filter.pagination.offset.unwrap_or(0).max(0) as i64;

    let tags = normalize_tag_values(filter.data.tags);
    let search = filter.data.search.filter(|s| !s.trim().is_empty());

    let items = state
        .storage
        .query_items(
            filter.data.collection_id.map(|id| id as i64),
            tags,
            search.as_deref(),
            offset,
            limit,
        )
        .await?;

    let total = get_total(&items);

    let mut dtos = Vec::with_capacity(items.len());
    for item in items {
        if let Ok(ok_item) = item_to_dto(&state.storage, item.data).await {
            dtos.push(ok_item);
        }
    }

    Ok(Page::new(dtos, limit as u32, offset as u32, total))
}

#[tauri::command]
#[specta::specta]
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

#[derive(Debug, Type, Serialize, Deserialize)]
pub struct Search {
    pub search: Option<String>,
}

#[tauri::command]
#[specta::specta]
pub async fn search_tags(
    params: Paginated<Search>,
    state: State<'_, AppState>,
) -> Result<Page<TagDto>, ServiceError> {
    let query = params.data.search.as_deref().map(str::trim);

    let limit = params.pagination.limit.unwrap_or(50).clamp(1, 200) as i64;
    let offset = params.pagination.offset.unwrap_or(0).max(0) as i64;
    let tags = state
        .storage
        .search_tags_paginated(query.as_deref(), limit, offset)
        .await?;

    let total = get_total(&tags);

    let dtos = tags
        .into_iter()
        .map(|t| t.data)
        .map(|tag| {
            Ok(TagDto {
                id: convert_id(tag.id)?,
                name: tag.name,
            })
        })
        .collect::<Result<Vec<_>, ServiceError>>()?;

    Ok(Page::new(dtos, limit as u32, offset as u32, total))
}

#[tauri::command]
#[specta::specta]
/// Replace tags on an item by name
pub async fn update_tags(
    item_id: i32,
    tags: Vec<String>,
    state: State<'_, AppState>,
) -> Result<ItemDto, ServiceError> {
    let item_id = item_id as i64;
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
#[specta::specta]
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
        id: convert_id(collection.id)?,
        name: collection.name,
        description: collection.description,
        item_count: 0,
    })
}

#[tauri::command]
#[specta::specta]
pub async fn delete_collection(
    collection_id: i32,
    state: State<'_, AppState>,
) -> Result<(), ServiceError> {
    state
        .storage
        .delete_collection(collection_id as i64)
        .await
        .map_err(ServiceError::from)
}
