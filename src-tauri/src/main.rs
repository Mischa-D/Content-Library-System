// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;
mod metadata_fetcher;
mod service;
mod storage;

use db::connection::establish_connection;
use db::migrations::run_migrations;
use db::repository::Storage;
use service::*;
use storage::AssetManager;

use std::path::PathBuf;
use std::sync::Arc;

use specta_typescript::Typescript;
use tauri_specta::{Builder, collect_commands};

pub struct AppState {
    pub storage: Arc<Storage>,
    pub asset_manager: Arc<AssetManager>,
}

#[tokio::main]
async fn main() {
    let builder = Builder::<tauri::Wry>::new()
        // Then register them (separated by a comma)
        .commands(collect_commands![
            add_item_manual,
            remove_item,
            get_collections,
            get_items,
            search_items,
            update_tags,
            create_collection,
            delete_collection,
            search_tags,
        ]);

    #[cfg(debug_assertions)] // <- Only export on non-release builds
    builder
        .export(Typescript::default(), "../src/bindings.ts")
        .expect("Failed to export typescript bindings");

    let pool = establish_connection().await;

    run_migrations(&pool)
        .await
        .expect("Failed to run database migrations");

    // Setup asset manager
    let app_data_dir = PathBuf::from("app_data");
    let asset_manager = Arc::new(AssetManager::new(app_data_dir));

    let storage = Arc::new(Storage::new(Arc::new(pool), Arc::clone(&asset_manager)));

    tauri::Builder::default()
        .manage(AppState {
            storage,
            asset_manager,
        })
        .invoke_handler(builder.invoke_handler())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
