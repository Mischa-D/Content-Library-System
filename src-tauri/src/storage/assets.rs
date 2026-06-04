use sha2::{Sha256, Digest};
use std::path::{Path, PathBuf};
use tokio::fs;

pub const MAX_IMAGE_SIZE: u64 = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES: &[&str] = &[
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
];

pub struct AssetManager {
    assets_dir: PathBuf,
}

impl AssetManager {
    pub fn new(base_dir: PathBuf) -> Self {
        Self {
            assets_dir: base_dir.join("assets"),
        }
    }

    /// Calculate SHA-256 hash of bytes
    pub fn hash_bytes(data: &[u8]) -> String {
        let mut hasher = Sha256::new();
        hasher.update(data);
        hex::encode(hasher.finalize())
    }

    /// Derive storage path from hash (sharding by first 2 chars)
    /// Example: a4d93c8f... -> a4/a4d93c8f...
    pub fn derive_storage_path(hash: &str) -> String {
        if hash.len() < 2 {
            return hash.to_string();
        }
        format!("{}/{}", &hash[..2], hash)
    }

    /// Get absolute filesystem path for a stored asset
    pub fn get_asset_path(&self, storage_path: &str) -> PathBuf {
        self.assets_dir.join(storage_path)
    }

    /// Validate asset before storage
    pub fn validate_asset(
        size_bytes: u64,
        mime_type: &str,
    ) -> Result<(), String> {
        // Check file size
        if size_bytes > MAX_IMAGE_SIZE {
            return Err(format!(
                "File size {} exceeds maximum of {} bytes",
                size_bytes, MAX_IMAGE_SIZE
            ));
        }

        // Check MIME type
        if !ALLOWED_MIME_TYPES.contains(&mime_type) {
            return Err(format!(
                "MIME type '{}' not allowed. Allowed: {:?}",
                mime_type, ALLOWED_MIME_TYPES
            ));
        }

        Ok(())
    }

    /// Store asset file on disk
    /// Returns the storage path (relative path within assets directory)
    pub async fn store_asset(&self, hash: &str, data: &[u8]) -> Result<String, std::io::Error> {
        let storage_path = Self::derive_storage_path(hash);
        let full_path = self.get_asset_path(&storage_path);

        // Create directory if it doesn't exist
        if let Some(parent) = full_path.parent() {
            fs::create_dir_all(parent).await?;
        }

        // Write file
        fs::write(&full_path, data).await?;

        Ok(storage_path)
    }

    /// Retrieve asset from disk
    pub async fn retrieve_asset(&self, storage_path: &str) -> Result<Vec<u8>, std::io::Error> {
        let full_path = self.get_asset_path(storage_path);
        fs::read(full_path).await
    }

    /// Delete asset file from disk
    pub async fn delete_asset(&self, storage_path: &str) -> Result<(), std::io::Error> {
        let full_path = self.get_asset_path(storage_path);
        
        if full_path.exists() {
            fs::remove_file(&full_path).await?;
            
            // Try to remove empty parent directory (shard directory)
            if let Some(parent) = full_path.parent() {
                // This is best-effort, ignore errors if directory isn't empty
                let _ = fs::remove_dir(parent).await;
            }
        }

        Ok(())
    }

    /// Check if asset file exists
    pub async fn asset_exists(&self, storage_path: &str) -> Result<bool, std::io::Error> {
        let full_path = self.get_asset_path(storage_path);
        Ok(full_path.exists())
    }

    /// Cleanup orphan assets
    /// Lists all files in the assets directory
    pub async fn list_all_assets(&self) -> Result<Vec<String>, std::io::Error> {
        let mut assets = Vec::new();
        
        if self.assets_dir.exists() {
            self.list_dir_recursive(&self.assets_dir, &mut assets).await?;
        }
        
        Ok(assets)
    }

    async fn list_dir_recursive(
        &self,
        dir: &Path,
        assets: &mut Vec<String>,
    ) -> Result<(), std::io::Error> {
        let mut entries = fs::read_dir(dir).await?;

        while let Some(entry) = entries.next_entry().await? {
            let path = entry.path();
            
            if path.is_dir() {
                Box::pin(self.list_dir_recursive(&path, assets)).await?;
            } else if path.is_file() {
                // Get relative path from assets directory
                if let Ok(rel_path) = path.strip_prefix(&self.assets_dir) {
                    assets.push(rel_path.to_string_lossy().to_string());
                }
            }
        }

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_hash_bytes() {
        let data = b"test data";
        let hash = AssetManager::hash_bytes(data);
        assert_eq!(hash.len(), 64); // SHA256 produces 64 hex characters
    }

    #[test]
    fn test_derive_storage_path() {
        let hash = "a4d93c8f1234567890abcdef";
        let path = AssetManager::derive_storage_path(hash);
        assert_eq!(path, "a4/a4d93c8f1234567890abcdef");
    }

    #[test]
    fn test_validate_asset_size() {
        let result = AssetManager::validate_asset(MAX_IMAGE_SIZE + 1, "image/jpeg");
        assert!(result.is_err());
    }

    #[test]
    fn test_validate_asset_mime_type() {
        let result = AssetManager::validate_asset(1000, "image/jpeg");
        assert!(result.is_ok());

        let result = AssetManager::validate_asset(1000, "image/bmp");
        assert!(result.is_err());
    }
}
