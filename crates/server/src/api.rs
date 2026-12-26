use crate::App;
use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use serde::{Deserialize, Serialize};
use simulation::{Action, Stock};
use sqlx::SqlitePool;
use storage::Snapshot;
#[derive(Deserialize)]
pub(crate) struct Request {
    revision: i64,
    action: Action,
}
type Error = (StatusCode, &'static str);
fn internal(err: impl std::fmt::Display) -> Error {
    eprintln!("{err}");
    (StatusCode::INTERNAL_SERVER_ERROR, "Lỗi lưu hành trình")
}
async fn load(db: &SqlitePool, id: &str) -> Result<Snapshot, Error> {
    if id.len() != 32 || !id.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err((StatusCode::BAD_REQUEST, "Mã không hợp lệ"));
    }

    storage::load(db, id).await.map_err(internal)
}
#[derive(Serialize)]
pub(crate) struct Setup {
    #[serde(flatten)]
    state: Snapshot,
    build: Vec<Stock>,
    professions: &'static [simulation::Profession],
    buildable: &'static [usize],
    research: [Stock; 3],
    drift_items: [Vec<usize>; simulation::ZONES],
}
pub(crate) async fn start(
    State(app): State<App>,
    Path(id): Path<String>,
) -> Result<Json<Setup>, Error> {
    let mut state = load(&app.db, &id).await?;
    state.game.prepare(&app.rules);
    Ok(Json(Setup {
        state,
        build: app.rules.build.clone(),
        professions: simulation::PROFESSIONS,
        buildable: simulation::BUILDABLE,
        research: app.rules.research,
        drift_items: std::array::from_fn(|zone| app.rules.drift_items(zone)),
    }))
}
pub(crate) async fn update(
    State(app): State<App>,
    Path(id): Path<String>,
    Json(req): Json<Request>,
) -> Result<Json<Snapshot>, Error> {
    const CONFLICT: Error = (StatusCode::CONFLICT, "Ván chơi đã thay đổi ở cửa sổ khác");
    let mut state = load(&app.db, &id).await?;
    if state.revision != req.revision {
        return Err(CONFLICT);
    }
    state.game.prepare(&app.rules);
    let restart = matches!(req.action, Action::Restart);
    if !restart {
        state.game.voyage.seed_once(route_seed);
    }
    state
        .game
        .apply(req.action, &app.rules)
        .map_err(|msg| (StatusCode::UNPROCESSABLE_ENTITY, msg))?;
    state.game.prepare(&app.rules);
    if restart {
        state.game.voyage.seed_once(route_seed);
    }
    state.revision += 1;

    if !storage::save(&app.db, &id, &state)
        .await
        .map_err(internal)?
    {
        return Err(CONFLICT);
    }
    Ok(Json(state))
}

fn route_seed() -> u32 {
    use std::hash::{BuildHasher, RandomState};
    RandomState::new().hash_one(0u8) as u32
}
