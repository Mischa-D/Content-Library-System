// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;

use db::connection::establish_connection;
use db::schema::initialize_schema;

use sqlx::SqlitePool;

pub struct AppState {
    pub db: SqlitePool,
}

#[tokio::main]
async fn main() {
    let pool = establish_connection().await;

    initialize_schema(&pool).await;

    tauri::Builder::default()
        .manage(AppState { db: pool })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
