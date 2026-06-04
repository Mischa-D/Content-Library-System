use sqlx::Error as SqlxError;

#[derive(Debug)]
pub enum StorageError {
    Database(SqlxError),
    NotFound,
    Duplicate,
    InvalidReference,
    InvalidAsset(String),
    IoError(String),
}

pub type StorageResult<T> = Result<T, StorageError>;

impl From<SqlxError> for StorageError {
    fn from(error: SqlxError) -> Self {
        StorageError::Database(error)
    }
}

impl From<std::io::Error> for StorageError {
    fn from(error: std::io::Error) -> Self {
        StorageError::IoError(error.to_string())
    }
}

