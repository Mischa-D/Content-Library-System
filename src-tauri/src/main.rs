// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;

use db::connection::establish_connection;
use db::migrations::run_migrations;
use db::repository::Storage;

use std::sync::Arc;

pub struct AppState {
    pub storage: Arc<Storage>,
}

#[tokio::main]
async fn main() {
    let pool = establish_connection().await;

    run_migrations(&pool)
        .await
        .expect("Failed to run database migrations");

    let storage = Arc::new(Storage::new(Arc::new(pool)));

    tauri::Builder::default()
        .manage(AppState { storage })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
