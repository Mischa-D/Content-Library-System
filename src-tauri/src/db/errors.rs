use sqlx::Error as SqlxError;

#[derive(Debug)]
pub enum StorageError {
    Database(SqlxError),
    NotFound,
    Duplicate,
    InvalidReference,
}

pub type StorageResult<T> = Result<T, StorageError>;

impl From<SqlxError> for StorageError {
    fn from(error: SqlxError) -> Self {
        StorageError::Database(error)
    }
}
