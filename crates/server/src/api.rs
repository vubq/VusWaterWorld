use crate::App;
use axum::{
    Json,
    extract::State,
    http::{HeaderMap, StatusCode},
};
use serde::{Deserialize, Serialize};
use simulation::{Action, Stock};

use storage::Snapshot;
#[derive(Deserialize)]
pub(crate) struct Request {
    revision: i64,
    action: Action,
}
pub(crate) type Error = (StatusCode, &'static str);
pub(crate) fn internal(_err: impl std::fmt::Display) -> Error {
    eprintln!("Game storage or session error");
    (StatusCode::INTERNAL_SERVER_ERROR, "Lỗi lưu hành trình")
}
#[derive(Serialize)]
pub(crate) struct View {
    #[serde(flatten)]
    state: Snapshot,
    approaches: Vec<simulation::Approach>,
}
impl View {
    fn new(state: Snapshot, app: &App) -> Self {
        let approaches = state.game.approaches(&app.rules);
        Self { state, approaches }
    }
}
#[derive(Serialize)]
pub(crate) struct Setup {
    #[serde(flatten)]
    state: View,
    review: bool,
    build: Vec<simulation::Goods>,
    rack_cost: simulation::Goods,
    recipes: &'static [simulation::Recipe],
    professions: &'static [simulation::Profession],
    buildable: &'static [usize],
    research: [Stock; 3],
    drift_items: [Vec<usize>; simulation::ZONES],
}
pub(crate) async fn start(
    State(app): State<App>,
    headers: HeaderMap,
) -> Result<Json<Setup>, Error> {
    let id = crate::auth::require(&app, &headers).await?;
    let mut state = storage::load(&app.db, id).await.map_err(internal)?;
    initial_currents(&mut state.game, id);
    state.game.prepare(&app.rules);
    Ok(Json(Setup {
        state: View::new(state, &app),
        review: app.review,
        build: app.rules.build.clone(),
        rack_cost: simulation::rack_cost(),
        recipes: simulation::RECIPES,
        professions: simulation::PROFESSIONS,
        buildable: simulation::BUILDABLE,
        research: app.rules.research,
        drift_items: std::array::from_fn(|zone| app.rules.drift_items(zone)),
    }))
}
pub(crate) async fn update(
    State(app): State<App>,
    headers: HeaderMap,
    Json(req): Json<Request>,
) -> Result<Json<View>, Error> {
    const CONFLICT: Error = (StatusCode::CONFLICT, "Dữ liệu đã thay đổi ở cửa sổ khác");
    let id = crate::auth::require(&app, &headers).await?;
    let mut state = storage::load(&app.db, id).await.map_err(internal)?;
    if state.revision != req.revision {
        return Err(CONFLICT);
    }
    state.game.prepare(&app.rules);
    let restart = matches!(req.action, Action::Restart);
    if !restart {
        initial_currents(&mut state.game, id);
    }
    state
        .game
        .apply(req.action, &app.rules)
        .map_err(|msg| (StatusCode::UNPROCESSABLE_ENTITY, msg))?;
    state.game.prepare(&app.rules);
    if restart {
        state.game.seed_currents(route_seed);
    }
    state.revision += 1;

    if !storage::save(&app.db, id, &state).await.map_err(internal)? {
        return Err(CONFLICT);
    }
    Ok(Json(View::new(state, &app)))
}

fn route_seed() -> u32 {
    use std::hash::{BuildHasher, RandomState};
    RandomState::new().hash_one(0u8) as u32
}

// GET is read-only. Reuse the same per-account preview on the first write,
// before the snapshot has a persisted voyage and supply seed.
fn initial_currents(game: &mut simulation::Game, id: i64) {
    use std::{
        hash::{BuildHasher, RandomState},
        sync::LazyLock,
    };
    static SEEDS: LazyLock<RandomState> = LazyLock::new(RandomState::new);
    let mut n = 0;
    game.seed_currents(|| {
        n += 1;
        SEEDS.hash_one((id, n)) as u32
    });
}
