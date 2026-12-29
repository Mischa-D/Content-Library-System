use serde::{Deserialize, Serialize};
use specta::Type;

#[derive(Serialize, Deserialize, Type)]
pub struct Pagination {
    pub offset: Option<u32>,
    pub limit: Option<u32>,
}

#[derive(Serialize, Deserialize, Type)]
pub struct Paginated<T: Type> {
    #[serde(flatten)]
    pub data: T,

    #[serde(flatten)]
    pub pagination: Pagination,
}

#[derive(Serialize, Deserialize, Type)]
pub struct PageMeta {
    pub offset: u32,
    pub limit: u32,
    pub count: u32,
    pub total: u32,
    pub has_next_page: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct Page<T: Type> {
    pub data: Vec<T>,

    #[serde(flatten)]
    pub meta: PageMeta,
}

impl<T: Type> Page<T> {
    pub fn new(data: Vec<T>, limit: u32, offset: u32, total: u32) -> Self {
        let count = data.len() as u32;

        Self {
            data,
            meta: PageMeta {
                offset,
                limit,
                count,
                total,
                has_next_page: count + offset < total,
            },
        }
    }
}
