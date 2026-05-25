// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod db;

use db::connection::establish_connection;
use db::schema::initialize_schema;

#[tokio::main]
async fn main() {
    let pool = establish_connection().await;

    initialize_schema(&pool).await;

    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
