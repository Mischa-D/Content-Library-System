use sqlx::SqlitePool;

pub async fn initialize_schema(pool: &SqlitePool) {
    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS item (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            title TEXT,
            media_type TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            source TEXT
        );
        "#,
    )
    .execute(pool)
    .await
    .expect("Failed to create item table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS tag (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        );
        "#,
    )
    .execute(pool)
    .await
    .expect("Failed to create tag table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS item_tag (
            item_id INTEGER NOT NULL,
            tag_id INTEGER NOT NULL,
            PRIMARY KEY (item_id, tag_id),
            FOREIGN KEY (item_id) REFERENCES item(id) ON DELETE CASCADE,
            FOREIGN KEY (tag_id) REFERENCES tag(id) ON DELETE CASCADE
        );
        "#,
    )
    .execute(pool)
    .await
    .expect("Failed to create item_tag table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS collection (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT
        );
        "#,
    )
    .execute(pool)
    .await
    .expect("Failed to create collection table");

    sqlx::query(
        r#"
        CREATE TABLE IF NOT EXISTS collection_item (
            collection_id INTEGER NOT NULL,
            item_id INTEGER NOT NULL,
            position INTEGER,
            PRIMARY KEY (collection_id, item_id),
            FOREIGN KEY (collection_id) REFERENCES collection(id) ON DELETE CASCADE,
            FOREIGN KEY (item_id) REFERENCES item(id) ON DELETE CASCADE
        );
        "#,
    )
    .execute(pool)
    .await
    .expect("Failed to create collection_item table");
}