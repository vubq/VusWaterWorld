use crate::storage::{self, Snapshot};
use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use serde::{Deserialize, Serialize};
use simulation::{Action, Stock};
use sqlx::SqlitePool;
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
    build: [Stock; 4],
    research: [Stock; 3],
    travel: Stock,
}
pub(crate) async fn start(
    State(db): State<SqlitePool>,
    Path(id): Path<String>,
) -> Result<Json<Setup>, Error> {
    Ok(Json(Setup {
        state: load(&db, &id).await?,
        build: simulation::BUILD,
        research: simulation::RESEARCH,
        travel: simulation::TRAVEL,
    }))
}
pub(crate) async fn update(
    State(db): State<SqlitePool>,
    Path(id): Path<String>,
    Json(req): Json<Request>,
) -> Result<Json<Snapshot>, Error> {
    const CONFLICT: Error = (StatusCode::CONFLICT, "Ván chơi đã thay đổi ở cửa sổ khác");
    let mut state = load(&db, &id).await?;
    if state.revision != req.revision {
        return Err(CONFLICT);
    }
    state
        .game
        .apply(req.action)
        .map_err(|msg| (StatusCode::UNPROCESSABLE_ENTITY, msg))?;
    state.revision += 1;

    if !storage::save(&db, &id, &state).await.map_err(internal)? {
        return Err(CONFLICT);
    }
    Ok(Json(state))
}
