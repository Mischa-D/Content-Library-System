use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Item {
    pub id: i64,
    pub url: String,
    pub title: Option<String>,
    pub media_type: Option<String>,
    pub created_at: Option<String>,
    pub source: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Tag {
    pub id: i64,
    pub name: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ItemTag {
    pub item_id: i64,
    pub tag_id: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Collection {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CollectionItem {
    pub collection_id: i64,
    pub item_id: i64,
    pub position: Option<i64>,
}