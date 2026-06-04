use crate::db::errors::{StorageError, StorageResult};
use crate::storage::{assets::MAX_IMAGE_SIZE, AssetManager};
use reqwest::Url;
use scraper::{Html, Selector};
use std::sync::Arc;

pub struct MetadataFetcher {
    asset_manager: Arc<AssetManager>,
    http_client: reqwest::Client,
}

impl MetadataFetcher {
    pub fn new(asset_manager: Arc<AssetManager>) -> Self {
        Self {
            asset_manager,
            http_client: reqwest::Client::new(),
        }
    }

    /// Find an OpenGraph / preview image URL from a page without downloading the image.
    /// Returns an absolute URL string if found.
    pub async fn find_og_image_url(&self, page_url: &str) -> StorageResult<Option<String>> {
        let response = self
            .http_client
            .get(page_url)
            .send()
            .await
            .map_err(|e| StorageError::InvalidAsset(format!("Failed to fetch page: {}", e)))?;

        let body = response
            .text()
            .await
            .map_err(|e| StorageError::InvalidAsset(format!("Failed to read page body: {}", e)))?;

        let document = Html::parse_document(&body);

        // Prefer OpenGraph `og:image` (and secure variants) and twitter:image
        let meta_sel = Selector::parse("meta[property], meta[name]").unwrap();
        let opengraph_props = ["og:image", "og:image:secure_url", "twitter:image"];
        for el in document.select(&meta_sel) {
            let Some(prop) = el
                .value()
                .attr("property")
                .or_else(|| el.value().attr("name"))
                .map(|s| s.to_lowercase())
            else {
                continue;
            };

            if !opengraph_props.contains(&prop.as_str()) {
                continue;
            }

            let Some(content) = el.value().attr("content") else {
                continue;
            };

            match self.resolve_url(page_url, content) {
                Ok(resolved) => return Ok(Some(resolved)),
                Err(_) => continue,
            }
        }

        // Fallback to link[rel="image_src"] or similar
        // icon/apple-touch-icon are left out for now, but could be added as a last resort
        let link_sel = Selector::parse("link[rel]").unwrap();
        for el in document.select(&link_sel) {
            let Some(rel) = el.value().attr("rel").map(|s| s.to_lowercase()) else {
                continue;
            };
            if !rel.contains("image_src") {
                continue;
            }
            let Some(href) = el.value().attr("href") else {
                continue;
            };

            match self.resolve_url(page_url, href) {
                Ok(resolved) => return Ok(Some(resolved)),
                Err(_) => continue,
            }
        }

        Ok(None)
    }

    fn resolve_url(&self, base_url: &str, content_url: &str) -> StorageResult<String> {
        // try to parse content_url as absolute URL first
        if let Ok(abs) = Url::parse(content_url) {
            return Ok(abs.to_string());
        }
        let base = Url::parse(base_url)
            .map_err(|e| StorageError::InvalidAsset(format!("Invalid base URL: {}", e)))?;
        let resolved = base
            .join(content_url)
            .map_err(|e| StorageError::InvalidAsset(format!("Failed to resolve URL: {}", e)))?;
        Ok(resolved.to_string())
    }

    /// Download image from URL
    pub async fn download_image(&self, url: &str) -> StorageResult<Vec<u8>> {
        let response =
            self.http_client.get(url).send().await.map_err(|e| {
                StorageError::InvalidAsset(format!("Failed to download image: {}", e))
            })?;

        let content_length = response.content_length().unwrap_or(0);

        // Check size before downloading
        if content_length > MAX_IMAGE_SIZE {
            return Err(StorageError::InvalidAsset(format!(
                "Image too large: {} bytes (max: {} bytes)",
                content_length, MAX_IMAGE_SIZE
            )));
        }

        // TODO: compress/convert image if it's too large

        let bytes = response
            .bytes()
            .await
            .map_err(|e| StorageError::InvalidAsset(format!("Failed to read image data: {}", e)))?
            .to_vec();

        // Final size check
        if (bytes.len() as u64) > MAX_IMAGE_SIZE {
            return Err(StorageError::InvalidAsset(format!(
                "Image too large: {} bytes (max: {} bytes)",
                bytes.len(),
                MAX_IMAGE_SIZE
            )));
        }

        Ok(bytes)
    }

    /// Extract MIME type from response headers
    pub async fn get_image_mime_type(&self, url: &str) -> StorageResult<String> {
        let response =
            self.http_client.head(url).send().await.map_err(|e| {
                StorageError::InvalidAsset(format!("Failed to fetch headers: {}", e))
            })?;

        let mime_type = response
            .headers()
            .get("content-type")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("image/jpeg")
            .to_string();

        Ok(mime_type)
    }

    /// Process image and create asset
    /// Returns (asset_id, storage_path) if asset was created or reused
    pub async fn process_and_store_image(
        &self,
        image_data: &[u8],
        mime_type: &str,
    ) -> StorageResult<(String, String)> {
        // Validate asset
        AssetManager::validate_asset(image_data.len() as u64, mime_type)
            .map_err(|e| StorageError::InvalidAsset(e))?;

        // Calculate hash
        let hash = AssetManager::hash_bytes(image_data);

        // Derive storage path
        let storage_path = AssetManager::derive_storage_path(&hash);

        // Store file
        self.asset_manager.store_asset(&hash, image_data).await?;

        Ok((hash, storage_path))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    #[test]
    fn test_fetcher_creation() {
        let asset_manager = Arc::new(AssetManager::new(PathBuf::from("/tmp")));
        let _fetcher = MetadataFetcher::new(asset_manager);
    }
}
