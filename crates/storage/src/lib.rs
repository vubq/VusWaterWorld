use serde::Serialize;
use simulation::Game;
use sqlx::{
    SqlitePool,
    sqlite::{SqliteConnectOptions, SqliteJournalMode},
};
#[derive(Serialize)]
pub struct Snapshot {
    pub revision: i64,
    pub game: Game,
}

pub type Error = Box<dyn std::error::Error + Send + Sync>;

const MIGRATIONS: &[&str] = &[
    include_str!("../../../migrations/001_saves.sql"),
    include_str!("../../../migrations/002_environment.sql"),
];
pub const FORMAT: i64 = 6;

pub async fn open(path: &str, role: &str) -> Result<SqlitePool, Error> {
    let db = SqlitePool::connect_with(
        SqliteConnectOptions::new()
            .filename(path)
            .create_if_missing(true)
            .journal_mode(SqliteJournalMode::Wal),
    )
    .await?;
    initialize(&db, role).await?;
    Ok(db)
}

pub async fn verify_environment(db: &SqlitePool, role: &str) -> Result<(), Error> {
    let (name, version): (String, i64) = sqlx::query_as(
        "SELECT name,user_version FROM environment, pragma_user_version WHERE singleton=1",
    )
    .fetch_one(db)
    .await?;
    if name != role || version != MIGRATIONS.len() as i64 {
        return Err("Database environment or schema mismatch".into());
    }
    Ok(())
}

pub async fn initialize(db: &SqlitePool, role: &str) -> Result<(), Error> {
    let mut tx = db.begin_with("BEGIN IMMEDIATE").await?;
    let version: i64 = sqlx::query_scalar("PRAGMA user_version")
        .fetch_one(&mut *tx)
        .await?;
    let pending = MIGRATIONS
        .get(version as usize..)
        .ok_or("Unsupported schema version")?;
    if version >= 2 {
        let name: String = sqlx::query_scalar("SELECT name FROM environment WHERE singleton=1")
            .fetch_one(&mut *tx)
            .await?;
        if name != role {
            return Err("Database environment mismatch".into());
        }
    }
    for sql in pending {
        sqlx::raw_sql(sql).execute(&mut *tx).await?;
    }
    if version < 2 {
        if role == "production"
            && sqlx::query_scalar::<_, bool>("SELECT EXISTS(SELECT 1 FROM saves)")
                .fetch_one(&mut *tx)
                .await?
        {
            return Err("Production requires a clean initial database".into());
        }
        sqlx::query("INSERT INTO environment VALUES(1,?)")
            .bind(role)
            .execute(&mut *tx)
            .await?;
    }
    if !pending.is_empty() {
        sqlx::query(&format!("PRAGMA user_version={}", MIGRATIONS.len()))
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;
    Ok(())
}

pub fn decode(format: i64, data: &str) -> Result<Game, Error> {
    match format {
        1..=FORMAT => {
            let mut game: Game = serde_json::from_str(data)?;
            game.upgrade(format)?;
            Ok(game)
        }
        _ => Err("Unsupported game save format".into()),
    }
}

// Release preflight runs on a disposable backup, never on the serving DB.
pub async fn check_all(db: &SqlitePool) -> Result<usize, Error> {
    let ids: Vec<String> = sqlx::query_scalar("SELECT id FROM saves")
        .fetch_all(db)
        .await?;
    for id in &ids {
        let game = load(db, id).await?.game;
        let encoded = serde_json::to_string(&game)?;
        if decode(FORMAT, &encoded)? != game {
            return Err("Save round trip failed".into());
        }
    }
    Ok(ids.len())
}

pub async fn load(db: &SqlitePool, id: &str) -> Result<Snapshot, Error> {
    let row: Option<(i64, String, i64)> =
        sqlx::query_as("SELECT revision,data,format_version FROM saves WHERE id=?")
            .bind(id)
            .fetch_optional(db)
            .await?;
    if let Some((revision, data, format)) = row {
        Ok(Snapshot {
            revision,
            game: decode(format, &data)?,
        })
    } else {
        Ok(Snapshot {
            revision: 0,
            game: Game::default(),
        })
    }
}

pub async fn save(db: &SqlitePool, id: &str, state: &Snapshot) -> Result<bool, Error> {
    // Compare-and-swap also guards two commands racing on the initial insert.

    let rows = sqlx::query(
        "INSERT INTO saves(id,revision,data,format_version) VALUES(?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,data=excluded.data,format_version=excluded.format_version
         WHERE saves.revision=?",
    )
    .bind(id)
    .bind(state.revision)
    .bind(serde_json::to_string(&state.game)?)
    .bind(FORMAT)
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
        initialize(&db, "dev").await.unwrap();
        let mut world = load(&db, "test").await.unwrap();
        assert_eq!(world.revision, 0);
        world
            .game
            .apply(
                simulation::Action::Build {
                    kind: 0,
                    x: 3,
                    z: 0,
                },
                &simulation::Balance::load("").unwrap(),
            )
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

    #[tokio::test]
    async fn legacy_saves_keep_data_and_cannot_be_adopted_by_production() {
        let db = sqlx::sqlite::SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .unwrap();
        sqlx::query(MIGRATIONS[0]).execute(&db).await.unwrap();
        let mut legacy = serde_json::to_value(Game::default()).unwrap();
        legacy.as_object_mut().unwrap().remove("sites");
        let json = legacy.to_string();
        sqlx::query("INSERT INTO saves VALUES('test',42,?)")
            .bind(&json)
            .execute(&db)
            .await
            .unwrap();
        assert!(initialize(&db, "production").await.is_err());
        initialize(&db, "dev").await.unwrap();
        initialize(&db, "dev").await.unwrap();
        assert!(initialize(&db, "production").await.is_err());
        assert!(verify_environment(&db, "production").await.is_err());
        let state = load(&db, "test").await.unwrap();
        assert_eq!(state.revision, 42);
        assert_eq!(state.game, Game::default());
        let mut updated = state;
        updated.revision += 1;
        assert!(save(&db, "test", &updated).await.unwrap());
        let format: i64 = sqlx::query_scalar("SELECT format_version FROM saves")
            .fetch_one(&db)
            .await
            .unwrap();
        assert_eq!(format, FORMAT);
        sqlx::query("UPDATE saves SET format_version=999")
            .execute(&db)
            .await
            .unwrap();
        assert!(check_all(&db).await.is_err());
        sqlx::query("PRAGMA user_version=999")
            .execute(&db)
            .await
            .unwrap();
        assert!(initialize(&db, "dev").await.is_err());
    }

    #[test]
    fn format_two_partial_site_preserves_payment_and_worker() {
        let mut v = serde_json::to_value(Game::default()).unwrap();
        v["stock"] = serde_json::json!([18, 8, 5, 24, 30, 0]);
        for key in ["objects", "serial", "gear", "extra", "drops"] {
            v.as_object_mut().unwrap().remove(key);
        }
        v["people"] = serde_json::json!([{"job":2,"health":91,"hunger":77,"thirst":62,"progress":3,"xp":[11,0,5,0]},{"job":0,"health":100,"hunger":95,"thirst":95,"progress":0,"xp":[6,0,0,0]},{"job":3,"health":100,"hunger":95,"thirst":95,"progress":0,"xp":[0,0,0,5]}]);
        v["sites"] = serde_json::json!([{"kind":0,"x":3,"z":0,"worker":0,"work":8,"total":20,"cost":[4,1,0,0,0,0],"spent":[2,0,0,0,0,0],"route":[[1,0],[2,0]],"arrival":0}]);
        let mut g = decode(2, &v.to_string()).unwrap();
        assert_eq!(g.people[0].pos, (2, 0));
        assert_eq!(g.people[0].legacy_progress, 3);
        assert_eq!(g.people[0].level(0), 2);
        assert_eq!(g.people[0].level(2), 1);
        assert_eq!(g.sites[0].assigned, Some(0));
        g.drift = [500; 12];
        assert_eq!(
            g,
            decode(FORMAT, &serde_json::to_string(&g).unwrap()).unwrap()
        );
        let rules = simulation::Balance::load("").unwrap();
        for _ in 0..4 {
            g.apply(simulation::Action::Tick { steps: 12 }, &rules)
                .unwrap();
        }
        assert_eq!(g.buildings, [(4, -1, -1), (0, 3, 0)]);
        assert_eq!(g.stock[..2], [16, 7]);
    }
}
