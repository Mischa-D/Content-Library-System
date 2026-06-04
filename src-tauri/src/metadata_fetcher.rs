use crate::db::errors::{StorageError, StorageResult};
use crate::storage::assets::MAX_IMAGE_SIZE;
use reqwest::Url;
use scraper::{Html, Selector};

#[derive(Debug)]
pub struct PageMetadata {
    pub title: Option<String>,
    pub preview_image_url: Option<String>,
}

pub struct MetadataFetcher {
    http_client: reqwest::Client,
}

impl MetadataFetcher {
    pub fn new() -> Self {
        Self {
            http_client: reqwest::Client::new(),
        }
    }

    pub async fn fetch_metadata(&self, page_url: &str) -> StorageResult<PageMetadata> {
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
        let title = self
            .extract_title(&document)
            .or_else(|| self.extract_og_title(&document));
        let preview_image_url = self
            .extract_image_url(&document, page_url)
            .and_then(|url| self.resolve_url(page_url, &url).ok());
        let _favicon_url = self
            .extract_favicon_url(&document)
            .and_then(|url| self.resolve_url(page_url, &url).ok());

        Ok(PageMetadata {
            title,
            preview_image_url,
        })
    }

    fn extract_title(&self, document: &Html) -> Option<String> {
        let selector = Selector::parse("title").unwrap();
        document
            .select(&selector)
            .next()
            .map(|el| el.text().collect::<String>().trim().to_string())
            .filter(|value| !value.is_empty())
    }

    fn extract_og_title(&self, document: &Html) -> Option<String> {
        let selector = Selector::parse("meta[property], meta[name]").unwrap();
        let title_props = ["og:title", "twitter:title"];

        for el in document.select(&selector) {
            let Some(prop) = el
                .value()
                .attr("property")
                .or_else(|| el.value().attr("name"))
                .map(|s| s.to_lowercase())
            else {
                continue;
            };

            if title_props.contains(&prop.as_str()) {
                let content = el.value().attr("content").and_then(trim_and_to_string);

                match content {
                    Some(value) => return Some(value),
                    None => continue,
                }
            }
        }

        None
    }

    /// Find an OpenGraph / preview image URL from a page without downloading the image.
    /// Returns an absolute URL string if found.
    fn extract_image_url(&self, document: &Html, page_url: &str) -> Option<String> {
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
                Ok(resolved) => return Some(resolved),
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
                Ok(resolved) => return Some(resolved),
                Err(_) => continue,
            }
        }

        None
    }

    fn extract_favicon_url(&self, document: &Html) -> Option<String> {
        let selector = Selector::parse("link[rel]").unwrap();
        let favicon_rels = [
            "icon",
            "shortcut icon",
            "apple-touch-icon",
            "apple-touch-icon-precomposed",
        ];

        for el in document.select(&selector) {
            let Some(rel) = el.value().attr("rel").map(|s| s.to_lowercase()) else {
                continue;
            };

            if favicon_rels.iter().any(|expected| rel.contains(expected)) {
                let href = el.value().attr("href").and_then(trim_and_to_string);

                match href {
                    Some(value) => return Some(value),
                    None => continue,
                }
            }
        }

        None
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
}

fn trim_and_to_string(value: &str) -> Option<String> {
    let trimmed = value.trim().to_string();

    match trimmed {
        s if s.is_empty() => None,
        s => Some(s),
    }
}
