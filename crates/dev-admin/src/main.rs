//! Operator CLI. No HTTP route and no user-supplied database path.
mod stage;
use simulation::Game;
use sqlx::PgPool;
use storage::Error;

const RESOURCES: [&str; simulation::ITEMS] = [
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
    "sheet",
    "coil",
    "fuel",
    "fish",
    "lashed",
    "twig",
    "mesh",
    "snag",
    "reedbundle",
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
                .or_else(|| name.parse::<usize>().ok())
                .filter(|&idx| idx < game.people.len())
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
        ["castaway", "clear"] => {
            game.castaway = None;
        }
        ["castaway", "spawn", rest @ ..] => {
            let rules = simulation::Balance::load("")?;
            let mut kind = None;
            let mut rank = None;
            for tok in rest {
                match tok.to_ascii_lowercase().as_str() {
                    "raft" | "0" => kind = Some(0),
                    "islet" | "island" | "1" => kind = Some(1),
                    "boat" | "skiff" | "2" => kind = Some(2),
                    "c" => rank = Some(1),
                    "b" => rank = Some(2),
                    "a" => rank = Some(3),
                    "s" => rank = Some(4),
                    _ => return Err("Expected raft|islet|boat and/or C|B|A|S".into()),
                }
            }
            game.spawn_castaway_now(&rules, kind, rank);
        }
        _ => return Err("See docs/dev-admin.md for supported commands".into()),
    }
    Ok(())
}

async fn run(db: &PgPool, id: i64, args: &[&str]) -> Result<(), Error> {
    storage::verify_environment(db, "dev").await?;
    let mut state = storage::load(db, id).await?;
    if state.revision == 0 {
        return Err("DEV save not found. No data changed.".into());
    }
    match args {
        ["show"] | ["preview-stage", ..] => {
            if args[0] == "preview-stage" {
                stage::stage(&mut state.game, &args[1..])?;
                println!("Preview only. No save written.");
            }
            println!(
                "Deck {:?}, turned {:?}",
                state.game.buildings, state.game.turned
            );
            for p in &state.game.people {
                println!(
                    "Person {} ({}) rank={} sleeping_in={:?} resting={}",
                    p.id,
                    p.display_name(),
                    p.rank,
                    p.sleeping_in,
                    p.resting
                );
            }
            if let Some(c) = &state.game.castaway {
                println!(
                    "Castaway id={} name={} rank={} kind={} pos=({},{}) dismissed={}",
                    c.id, c.name, c.rank, c.kind, c.x, c.z, c.dismissed
                );
            }
        }
        ["stage", steps @ ..] => stage::stage(&mut state.game, steps)?,
        ["snapshot", op, name] => {
            if name.is_empty()
                || name.len() > 48
                || !name
                    .bytes()
                    .all(|c| c.is_ascii_alphanumeric() || b"_-".contains(&c))
            {
                return Err("Invalid snapshot name".into());
            }
            match *op {
                "create" => {
                    sqlx::query("INSERT INTO dev_snapshots VALUES ($1,$2,$3,$4::jsonb)")
                        .bind(id)
                        .bind(name)
                        .bind(storage::FORMAT)
                        .bind(serde_json::to_string(&state.game)?)
                        .execute(db)
                        .await?;
                }
                "restore" => {
                    let (format, data): (i64, String) = sqlx::query_as(
                        "SELECT format_version,data::text FROM dev_snapshots WHERE account_id=$1 AND name=$2",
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
    if !matches!(
        args,
        ["show"] | ["preview-stage", ..] | ["snapshot", "create", _]
    ) {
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
    let id = input.trim().parse::<i64>()?;
    let db = storage::open("dev", None).await?;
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
    #[test]
    fn edits_inventory_unlocks_health_and_time() {
        let mut sample = Game::default();
        edit(&mut sample, &["give", "plank", "90"]).unwrap();
        assert_eq!(sample.stock[0], 98);
        assert!(edit(&mut sample, &["set", "plank", "5000"]).is_err());
        edit(&mut sample, &["unlock", "signal"]).unwrap();
        edit(&mut sample, &["time", "set-day", "100"]).unwrap();
        edit(&mut sample, &["person", "minh", "health", "15"]).unwrap();
        assert_eq!(
            (sample.tech[2], sample.ticks, sample.people[0].health),
            (true, 47520, 15)
        );
        edit(&mut sample, &["give", "pumice", "105"]).unwrap();
        assert_eq!(sample.extra[5], 105);
        edit(&mut sample, &["take", "pumice", "6"]).unwrap();
        assert_eq!(sample.extra[5], 99);
        edit(&mut sample, &["castaway", "spawn", "islet", "A"]).unwrap();
        let c = sample.castaway.as_ref().unwrap();
        assert_eq!((c.kind, c.rank), (1, 3));
        edit(&mut sample, &["castaway", "clear"]).unwrap();
        assert!(sample.castaway.is_none());
    }
    #[tokio::test]
    #[ignore = "run by tests/smoke_local.py against an isolated PostgreSQL cluster"]
    async fn postgres_account_isolation() {
        use sqlx::postgres::{PgConnectOptions, PgPoolOptions};
        let socket = std::env::var("GAME_PG_SOCKET").unwrap();
        assert!(
            std::path::Path::new(&socket)
                .canonicalize()
                .unwrap()
                .starts_with("/tmp")
        );
        let options = PgConnectOptions::new()
            .socket(socket)
            .port(5432)
            .database("vuswaterworld-local");
        let db = PgPoolOptions::new()
            .max_connections(1)
            .connect_with(options)
            .await
            .unwrap();
        storage::verify_environment(&db, "local").await.unwrap();
        assert!(run(&db, 1, &["show"]).await.is_err());
        // Only this connection sees the DEV fixtures. Never update the real environment.
        sqlx::raw_sql("CREATE TEMP TABLE environment AS SELECT true singleton, 'dev'::text name, 1::integer schema_version;
            CREATE TEMP TABLE saves (LIKE public.saves INCLUDING ALL);
            CREATE TEMP TABLE dev_snapshots(account_id bigint, name text, format_version bigint, data jsonb, PRIMARY KEY(account_id,name));")
           .execute(&db).await.unwrap();
        assert!(run(&db, 1, &["show"]).await.is_err());
        for id in [1, 2] {
            let state = storage::Snapshot {
                revision: 1,
                game: Game::default(),
            };
            assert!(storage::save(&db, id, &state).await.unwrap());
            assert!(!storage::save(&db, id, &state).await.unwrap());
        }
        run(&db, 1, &["snapshot", "create", "start"]).await.unwrap();
        run(&db, 1, &["give", "plank", "90"]).await.unwrap();
        assert_eq!(storage::load(&db, 1).await.unwrap().game.stock[0], 98);
        assert!(
            run(&db, 2, &["snapshot", "restore", "start"])
                .await
                .is_err()
        );
        run(&db, 1, &["snapshot", "restore", "start"])
            .await
            .unwrap();
        let restored = storage::load(&db, 1).await.unwrap();
        assert_eq!(restored.game, Game::default());
        assert_eq!(restored.revision, 3);
        assert_eq!(storage::load(&db, 2).await.unwrap().revision, 1);
        assert!(!storage::save(&db, 1, &restored).await.unwrap());
        assert!(!storage::save(&db, 3, &restored).await.unwrap());
    }
}
