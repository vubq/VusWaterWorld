//! Operator CLI. No HTTP route and no user-supplied database path.
use simulation::Game;
use sqlx::{SqlitePool, sqlite::SqliteConnectOptions};
use storage::Error;

const DB: &str = "/var/lib/vuswaterworld-dev/dev.sqlite";
const RESOURCES: [&str; 12] = [
    "plank",
    "cord",
    "can",
    "ration",
    "canteen",
    "recorder",
    "bamboo",
    "empty",
    "foam",
    "kelp",
    "sailcloth",
    "pumice",
];

fn edit(game: &mut Game, args: &[&str]) -> Result<(), Error> {
    match args {
        [op @ ("give" | "take" | "set"), resource, amount] => {
            let i = RESOURCES
                .iter()
                .position(|name| name == resource)
                .ok_or("Unknown resource")?;
            let n = amount.parse::<u16>()?;
            let limit = game.qty(i).saturating_add(game.room_for(i));
            let value = if i < 6 {
                &mut game.stock[i]
            } else {
                &mut game.extra[i - 6]
            };
            *value = match *op {
                "give" => value.saturating_add(n).min(limit),
                "take" => value.saturating_sub(n),
                _ if n <= limit => n,
                _ => return Err(format!("Expected 0..{limit}").into()),
            };
        }
        ["unlock", "signal"] => game.tech[2] = true,
        ["time", "set-day", day] => {
            let day = day.parse::<u32>()?;
            if !(1..=100000).contains(&day) {
                return Err("Expected day 1..100000".into());
            }
            let ticks = (day - 1) * 480;
            for ready in &mut game.drift {
                *ready = ticks + ready.saturating_sub(game.ticks);
            }
            for person in &mut game.people {
                person.recall_until = ticks + person.recall_until.saturating_sub(game.ticks)
            }
            for site in &mut game.sites {
                site.arrival = ticks + site.arrival.saturating_sub(game.ticks)
            }
            game.ticks = ticks;
        }
        ["person", name, field, n] => {
            let i = ["minh", "an", "hai"]
                .iter()
                .position(|x| x == name)
                .ok_or("Unknown person")?;
            let person = &mut game.people[i];
            let n = n.parse::<u16>()?;
            if n > 100 {
                return Err("Expected 0..100".into());
            }
            match *field {
                "health" => person.health = n,
                "hunger" => person.hunger = n,
                "thirst" => person.thirst = n,
                _ => return Err("Expected health, hunger or thirst".into()),
            }
        }
        _ => return Err("See docs/dev-admin.md for supported commands".into()),
    }
    Ok(())
}

async fn run(db: &SqlitePool, id: &str, args: &[&str]) -> Result<(), Error> {
    storage::verify_environment(db, "dev").await?;
    let mut state = storage::load(db, id).await?;
    if state.revision == 0 {
        return Err("DEV save not found. No data changed.".into());
    }
    match args {
        ["show"] => (),
        ["snapshot", op, name] => {
            if name.is_empty()
                || name.len() > 48
                || !name
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || b"_-".contains(&c))
            {
                return Err("Invalid snapshot name".into());
            }
            sqlx::query(
                "CREATE TABLE IF NOT EXISTS dev_snapshots(
                save_id TEXT NOT NULL, name TEXT NOT NULL, format_version INTEGER NOT NULL,
                data TEXT NOT NULL, PRIMARY KEY(save_id,name))",
            )
            .execute(db)
            .await?;
            match *op {
                "create" => {
                    sqlx::query("INSERT INTO dev_snapshots VALUES (?,?,?,?)")
                        .bind(id)
                        .bind(name)
                        .bind(storage::FORMAT)
                        .bind(serde_json::to_string(&state.game)?)
                        .execute(db)
                        .await?;
                }
                "restore" => {
                    let (format, data): (i64, String) = sqlx::query_as(
                        "SELECT format_version,data FROM dev_snapshots WHERE save_id=? AND name=?",
                    )
                    .bind(id)
                    .bind(name)
                    .fetch_one(db)
                    .await?;
                    state.game = storage::decode(format, &data)?;
                }
                _ => return Err("Expected create or restore".into()),
            }
        }
        _ => edit(&mut state.game, args)?,
    }
    if !matches!(args, ["show"] | ["snapshot", "create", _]) {
        state.revision += 1;
        if !storage::save(db, id, &state).await? {
            return Err("Conflict. Pause DEV and retry.".into());
        }
    }
    println!(
        "DEV revision={} ticks={} stock={:?} extra={:?} tech={:?}",
        state.revision, state.game.ticks, state.game.stock, state.game.extra, state.game.tech
    );
    Ok(())
}

#[tokio::main(flavor = "current_thread")]
async fn main() -> Result<(), Error> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let mut input = String::new();
    std::io::stdin().read_line(&mut input)?;
    let id = input.trim();
    if id.len() != 32 || !id.bytes().all(|c| c.is_ascii_hexdigit()) {
        return Err("Expected a DEV save ID on stdin".into());
    }
    let db = SqlitePool::connect_with(
        SqliteConnectOptions::new()
            .filename(DB)
            .create_if_missing(false),
    )
    .await?;
    run(
        &db,
        id,
        &args.iter().map(String::as_str).collect::<Vec<_>>(),
    )
    .await?;
    db.close().await;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use storage::Snapshot;
    #[tokio::test]
    async fn admin_is_scoped_to_one_existing_dev_save() {
        let db = sqlx::sqlite::SqlitePoolOptions::new()
            .max_connections(1)
            .connect("sqlite::memory:")
            .await
            .unwrap();
        storage::initialize(&db, "production").await.unwrap();
        for id in ["a", "b"] {
            storage::save(
                &db,
                id,
                &Snapshot {
                    revision: 1,
                    game: Game::default(),
                },
            )
            .await
            .unwrap();
        }
        assert!(run(&db, "a", &["give", "plank", "90"]).await.is_err());
        sqlx::query("UPDATE environment SET name='dev'")
            .execute(&db)
            .await
            .unwrap();
        assert!(run(&db, "unknown", &["give", "plank", "90"]).await.is_err());
        run(&db, "a", &["snapshot", "create", "base"])
            .await
            .unwrap();
        run(&db, "a", &["give", "plank", "90"]).await.unwrap();
        let mut sample = Game::default();
        edit(&mut sample, &["give", "pumice", "105"]).unwrap();
        assert_eq!(sample.extra[5], 105);
        edit(&mut sample, &["take", "pumice", "6"]).unwrap();
        assert_eq!(sample.extra[5], 99);
        run(&db, "a", &["unlock", "signal"]).await.unwrap();
        run(&db, "a", &["time", "set-day", "100"]).await.unwrap();
        run(&db, "a", &["person", "minh", "health", "15"])
            .await
            .unwrap();
        let state = storage::load(&db, "a").await.unwrap();
        assert_eq!(
            (
                state.game.stock[0],
                state.game.tech[2],
                state.game.ticks,
                state.game.people[0].health
            ),
            (98, true, 47520, 15)
        );
        assert!(
            run(&db, "b", &["snapshot", "restore", "base"])
                .await
                .is_err()
        );
        assert!(run(&db, "a", &["set", "plank", "5000"]).await.is_err());
        run(&db, "a", &["snapshot", "restore", "base"])
            .await
            .unwrap();
        let restored = storage::load(&db, "a").await.unwrap();
        assert_eq!(restored.game, Game::default());
        assert_eq!(restored.revision, 6);
        assert_eq!(storage::load(&db, "b").await.unwrap().revision, 1);
    }
}
