use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Item {
    pub id: i64,
    pub url: String,
    pub title: String,
    pub media_type: String,
    pub created_at: String,
    pub source: String,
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
}
