// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;
mod storage;

use db::connection::establish_connection;
use db::migrations::run_migrations;
use db::repository::Storage;
use storage::AssetManager;

use std::sync::Arc;
use std::path::PathBuf;

pub struct AppState {
    pub storage: Arc<Storage>,
    pub asset_manager: Arc<AssetManager>,
}

#[tokio::main]
async fn main() {
    let pool = establish_connection().await;

    run_migrations(&pool)
        .await
        .expect("Failed to run database migrations");

    // Setup asset manager
    let app_data_dir = PathBuf::from("app_data");
    let asset_manager = Arc::new(AssetManager::new(app_data_dir));

    let storage = Arc::new(Storage::new(Arc::new(pool), Arc::clone(&asset_manager)));

    tauri::Builder::default()
        .manage(AppState { storage, asset_manager })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
