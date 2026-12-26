use serde::Serialize;
use simulation::Game;
use sqlx::{
    PgPool,
    postgres::{PgConnectOptions, PgPoolOptions},
};
use std::time::Duration;

#[derive(Serialize)]
pub struct Snapshot {
    pub revision: i64,
    pub game: Game,
}

pub type Error = Box<dyn std::error::Error + Send + Sync>;
pub const FORMAT: i64 = 7;

pub async fn open(role: &str, check: Option<&str>) -> Result<PgPool, Error> {
    if !matches!(role, "dev" | "production" | "local") {
        return Err("Unknown database environment".into());
    }
    let name = format!("vuswaterworld-{role}");
    let db_name = match check {
        Some(copy) if copy.starts_with(&format!("{name}-check-")) => copy,
        Some(_) => return Err("Expected a disposable preflight database".into()),
        None => &name,
    };
    let socket = if role == "local" {
        std::env::var("GAME_PG_SOCKET").unwrap_or_else(|_| {
            format!(
                "{}/.local/share/vuswaterworld-local",
                std::env::var("HOME").unwrap_or_default()
            )
        })
    } else {
        "/var/run/postgresql".into()
    };
    let mut options = PgConnectOptions::new()
        .socket(socket)
        .port(5432)
        .database(db_name);
    if role != "local" {
        options = options.username(&name);
    }
    let db = PgPoolOptions::new()
        .max_connections(8)
        .acquire_timeout(Duration::from_secs(5))
        .connect_with(options)
        .await?;
    verify_environment(&db, role).await?;
    Ok(db)
}

pub async fn verify_environment(db: &PgPool, role: &str) -> Result<(), Error> {
    let (name, version): (String, i32) =
        sqlx::query_as("SELECT name,schema_version FROM environment WHERE singleton")
            .fetch_one(db)
            .await?;
    if name != role || version != 1 {
        return Err("Database environment or schema mismatch".into());
    }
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
pub async fn check_all(db: &PgPool, role: &str) -> Result<usize, Error> {
    let ids: Vec<i64> = sqlx::query_scalar("SELECT account_id FROM saves")
        .fetch_all(db)
        .await?;
    for id in &ids {
        let game = load(db, *id).await?.game;
        let encoded = serde_json::to_string(&game)?;
        if decode(FORMAT, &encoded)? != game {
            return Err("Save round trip failed".into());
        }
    }
    if role == "dev" {
        let snapshots: Vec<(i64, String)> =
            sqlx::query_as("SELECT format_version,data::text FROM dev_snapshots")
                .fetch_all(db)
                .await?;
        for (format, data) in snapshots {
            decode(format, &data)?;
        }
    }
    Ok(ids.len())
}

pub async fn load(db: &PgPool, id: i64) -> Result<Snapshot, Error> {
    let row: Option<(i64, String, i64)> =
        sqlx::query_as("SELECT revision,data::text,format_version FROM saves WHERE account_id=$1")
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

pub async fn save(db: &PgPool, id: i64, state: &Snapshot) -> Result<bool, Error> {
    // A stale update must never re-create an absent save.
    let sql = if state.revision == 1 {
        "INSERT INTO saves(account_id,revision,data,format_version) VALUES($1,$2,$3::jsonb,$4)
         ON CONFLICT(account_id) DO NOTHING"
    } else {
        "UPDATE saves SET revision=$2,data=$3::jsonb,format_version=$4,updated_at=now()
         WHERE account_id=$1 AND revision=$2-1"
    };
    let rows = sqlx::query(sql)
        .bind(id)
        .bind(state.revision)
        .bind(serde_json::to_string(&state.game)?)
        .bind(FORMAT)
        .execute(db)
        .await?
        .rows_affected();
    Ok(rows == 1)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn legacy_saves_upgrade_but_future_versions_are_rejected() {
        let mut legacy = serde_json::to_value(Game::default()).unwrap();
        legacy.as_object_mut().unwrap().remove("sites");
        assert_eq!(decode(1, &legacy.to_string()).unwrap(), Game::default());
        assert!(decode(FORMAT + 1, &legacy.to_string()).is_err());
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
