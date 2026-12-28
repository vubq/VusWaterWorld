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
pub const FORMAT: i64 = 12;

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
            let mut game: Game = if format < 10 {
                let width = match format {
                    1..=7 => 12,
                    8 => 15,
                    _ => 18,
                };
                // Only widen the old inventory fields. Drift still has twelve slots.
                let mut old: serde_json::Value = serde_json::from_str(data)?;
                let widen = |v: &mut serde_json::Value, from: usize, to: usize| {
                    if let Some(a) = v.as_array_mut()
                        && a.len() == from
                    {
                        a.resize(to, 0.into());
                    }
                };
                if let Some(v) = old.get_mut("extra") {
                    widen(v, width - 6, simulation::ITEMS - 6);
                }
                if let Some(a) = old.get_mut("collection").and_then(|v| v.as_array_mut())
                    && a.len() == if format < 9 { 12 } else { 18 }
                {
                    a.resize(simulation::ITEMS, serde_json::json!({"mode":"auto"}));
                }
                for field in ["people", "sites", "drops", "objects", "production"] {
                    if let Some(entries) = old.get_mut(field).and_then(|v| v.as_array_mut()) {
                        for row in entries {
                            match field {
                                "objects" => {
                                    if let Some(v) = row.get_mut("goods") {
                                        widen(
                                            v,
                                            if format < 9 { 12 } else { 18 },
                                            simulation::ITEMS,
                                        );
                                    }
                                }
                                "production" => {
                                    if let Some(v) = row.get_mut("supplied") {
                                        widen(v, width, simulation::ITEMS);
                                    }
                                    if format < 9 && row["recipe"]["station"] == 6 {
                                        row["recipe"]["unit"] = 7.into();
                                    }
                                }
                                "sites" => {
                                    for k in ["cost", "spent", "supplied"] {
                                        if let Some(v) = row.get_mut(k) {
                                            widen(
                                                v,
                                                if format < 8 { 6 } else { width },
                                                simulation::ITEMS,
                                            );
                                        }
                                    }
                                }
                                "people" => {
                                    if let Some(v) = row.get_mut("cargo") {
                                        widen(v, width, simulation::ITEMS);
                                    }
                                }
                                _ => {
                                    if let Some(v) = row.get_mut(2) {
                                        widen(v, width, simulation::ITEMS);
                                    }
                                }
                            }
                        }
                    }
                }
                serde_json::from_value(old)?
            } else {
                serde_json::from_str(data)?
            };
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
    fn format_seven_keeps_stock_cargo_drops_and_legacy_skills() {
        let mut v = serde_json::to_value(Game::default()).unwrap();
        v.as_object_mut().unwrap().remove("production");
        v["extra"] = serde_json::json!([3, 4, 5, 6, 7, 8]);
        let mut cargo = [0; 12];
        cargo[11] = 1;
        v["drops"] = serde_json::json!([[0, 2, cargo]]);
        for p in v["people"].as_array_mut().unwrap() {
            p["cargo"] = serde_json::json!(cargo);
            for key in ["xp", "priorities", "branches"] {
                p[key].as_array_mut().unwrap().truncate(5);
            }
            p["xp"][4] = 47.into();
        }
        let g = decode(7, &v.to_string()).unwrap();
        assert_eq!(g.extra, [3, 4, 5, 6, 7, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
        assert_eq!(g.people[0].cargo[11], 1);
        assert_eq!(g.drops[0].2, g.people[0].cargo);
        assert_eq!(&g.people[0].xp[4..], &[47, 0, 0]);
        assert_eq!(&g.people[0].priorities[5..], &[2, 2]);
        assert_eq!(
            g,
            decode(FORMAT, &serde_json::to_string(&g).unwrap()).unwrap()
        );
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

#[cfg(test)]
#[test]
fn format_eight_preserves_inflight_batches_and_float_policies() {
    use simulation::{Action, Balance, Collection, Game};
    let mut game = Game::default();
    let rules = Balance::load("").unwrap();
    game.collection[5] = Collection::Reserve(8);
    game.buildings.push((6, 0, -2));
    game.extra[8] = 2;
    game.extra[1] = 3;
    game.apply(
        Action::Produce {
            x: 0,
            z: -2,
            item: 4,
            quantity: 3,
            person: Some(0),
        },
        &rules,
    )
    .unwrap();
    for _ in 0..50 {
        if game.production[0].tray == 1 {
            break;
        }
        game.apply(Action::Tick { steps: 1 }, &rules).unwrap();
    }
    assert_eq!(game.production[0].tray, 1);
    game.apply(
        Action::Build {
            kind: 0,
            x: 3,
            z: 1,
        },
        &rules,
    )
    .unwrap();
    let mut old = serde_json::to_value(&game).unwrap();
    for (k, n) in [("extra", 9), ("collection", 12)] {
        old[k].as_array_mut().unwrap().truncate(n);
    }
    for (field, k, n) in [
        ("people", "cargo", 15),
        ("objects", "goods", 12),
        ("production", "supplied", 15),
        ("sites", "cost", 15),
        ("sites", "supplied", 15),
        ("sites", "spent", 15),
    ] {
        for row in old[field].as_array_mut().unwrap() {
            row[k].as_array_mut().unwrap().truncate(n);
        }
    }
    let recipe = old["production"][0]["recipe"].as_object_mut().unwrap();
    recipe.remove("unit");
    recipe.remove("byproduct");
    assert_eq!(decode(8, &old.to_string()).unwrap(), game);
}

#[cfg(test)]
#[test]
fn format_nine_retains_cargo_claims_orders_and_parcels() {
    let mut g = Game::default();
    let r = simulation::Balance::load("").unwrap();
    g.apply(
        simulation::Action::Build {
            kind: 0,
            x: 3,
            z: 0,
        },
        &r,
    )
    .unwrap();
    g.extra[11] = 7;
    g.people[1].cargo[16] = 1;
    g.objects[2].parcel = 2;
    g.objects[2].goods[4] = 2;
    g.drops.push((0, 2, g.objects[2].goods));
    g.collection[16] = simulation::Collection::Limit(9);
    let mut v = serde_json::to_value(&g).unwrap();
    v.as_object_mut().unwrap().remove("scoops");
    v["extra"].as_array_mut().unwrap().truncate(12);
    v["collection"].as_array_mut().unwrap().truncate(18);
    for p in v["people"].as_array_mut().unwrap() {
        p["cargo"].as_array_mut().unwrap().truncate(18);
    }
    for p in v["objects"].as_array_mut().unwrap() {
        p["goods"].as_array_mut().unwrap().truncate(18);
    }
    for key in ["cost", "spent", "supplied"] {
        v["sites"][0][key].as_array_mut().unwrap().truncate(18);
    }
    v["drops"][0][2].as_array_mut().unwrap().truncate(18);
    assert_eq!(decode(9, &v.to_string()).unwrap(), g);
}

#[cfg(test)]
#[test]
fn format_eleven_upgrades_cleanly_and_persists_recruited_castaways() {
    let mut g = Game::default();
    let rules = simulation::Balance::load("").unwrap();
    let mut v11 = serde_json::to_value(&g).unwrap();
    for key in ["castaway", "castaway_next", "castaway_serial", "castaway_pity"] {
        v11.as_object_mut().unwrap().remove(key);
    }
    assert_eq!(decode(11, &v11.to_string()).unwrap(), g);

    g.buildings.extend([(11, -2, -2), (11, 1, -2)]);
    g.drift_seed = 99;
    g.spawn_castaway_now(&rules, Some(1), Some(3));
    let id = g.castaway.as_ref().unwrap().id;
    g.apply(simulation::Action::RecruitCastaway { id }, &rules)
        .unwrap();
    assert_eq!(g.people.len(), 4);
    assert_eq!(decode(FORMAT, &serde_json::to_string(&g).unwrap()).unwrap(), g);
}
