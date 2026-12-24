use serde::Serialize;
use simulation::Game;
use sqlx::{
    SqlitePool,
    sqlite::{SqliteConnectOptions, SqliteJournalMode},
};
#[derive(Serialize)]
pub(crate) struct Snapshot {
    pub revision: i64,
    pub game: Game,
}

type Error = Box<dyn std::error::Error + Send + Sync>;

pub(crate) async fn open(path: String) -> Result<SqlitePool, sqlx::Error> {
    let options = SqliteConnectOptions::new()
        .filename(path)
        .create_if_missing(true)
        .journal_mode(SqliteJournalMode::Wal);
    let db = SqlitePool::connect_with(options).await?;
    initialize(&db).await?;
    Ok(db)
}

async fn initialize(db: &SqlitePool) -> Result<(), sqlx::Error> {
    sqlx::query(include_str!("../schema.sql"))
        .execute(db)
        .await?;
    Ok(())
}

pub(crate) async fn load(db: &SqlitePool, id: &str) -> Result<Snapshot, Error> {
    let row: Option<(i64, String)> = sqlx::query_as("SELECT revision,data FROM saves WHERE id=?")
        .bind(id)
        .fetch_optional(db)
        .await?;
    if let Some((revision, data)) = row {
        Ok(Snapshot {
            revision,
            game: serde_json::from_str(&data)?,
        })
    } else {
        Ok(Snapshot {
            revision: 0,
            game: Game::default(),
        })
    }
}

pub(crate) async fn save(db: &SqlitePool, id: &str, state: &Snapshot) -> Result<bool, Error> {
    // Compare-and-swap also guards two commands racing on the initial insert.

    let rows = sqlx::query(
        "INSERT INTO saves(id,revision,data) VALUES(?,?,?)
         ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,data=excluded.data
         WHERE saves.revision=?",
    )
    .bind(id)
    .bind(state.revision)
    .bind(serde_json::to_string(&state.game)?)
    .bind(state.revision - 1)
    .execute(db)
    .await?
    .rows_affected();

    Ok(rows == 1)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[tokio::test]
    async fn save_roundtrip_rejects_stale_revisions() {
        let db = sqlx::sqlite::SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .unwrap();
        initialize(&db).await.unwrap();
        let mut world = load(&db, "test").await.unwrap();
        assert_eq!(world.revision, 0);
        world
            .game
            .apply(simulation::Action::Build {
                kind: 0,
                x: 3,
                z: 0,
            })
            .unwrap();
        world.revision += 1;
        assert!(save(&db, "test", &world).await.unwrap());
        assert!(!save(&db, "test", &world).await.unwrap());
        let restored = load(&db, "test").await.unwrap();
        assert_eq!(restored.game, world.game);
        assert_eq!(restored.revision, world.revision);
        world.revision += 1;
        assert!(save(&db, "test", &world).await.unwrap());
    }
}
