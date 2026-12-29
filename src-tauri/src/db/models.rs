use serde::{Deserialize, Serialize};
use sqlx::{FromRow, Row, sqlite::SqliteRow};

#[derive(Serialize, Deserialize)]
pub struct WithTotal<T> {
    #[serde(flatten)]
    pub data: T,

    pub total: i64,
}

impl<'r, T> FromRow<'r, SqliteRow> for WithTotal<T>
where
    T: FromRow<'r, SqliteRow>,
{
    fn from_row(row: &'r SqliteRow) -> Result<Self, sqlx::Error> {
        Ok(Self {
            data: T::from_row(row)?,
            total: row.try_get("total")?,
        })
    }
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Asset {
    pub id: i64,
    pub content_hash: String,
    pub mime_type: String,
    pub width: Option<u32>,
    pub height: Option<u32>,
    pub file_size_bytes: i64,
    pub storage_path: String,
    pub created_at: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Item {
    pub id: i64,
    pub url: String,
    pub title: String,
    pub media_type: String,
    pub created_at: String,
    pub source: String,
    pub preview_asset_id: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Tag {
    pub id: i64,
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Collection {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
}

// maybe move into a different module, since this potentially belongs to the application domain
#[derive(Debug, Serialize, Deserialize)]
pub struct NewItem {
    pub url: String,
    pub title: String,
    pub media_type: String,
    pub source: String,
    pub preview_asset_id: Option<i64>,
}
