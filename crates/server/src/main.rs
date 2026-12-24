mod api;
mod storage;
use api::{start, update};
use axum::{Router, routing::get};
use std::env;
use tower_http::services::ServeDir;
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let db = storage::open(env::var("GAME_DB").unwrap_or_else(|_| "world.sqlite".into())).await?;
    let app = Router::new()
        .route("/api/world/{id}", get(start).post(update))
        .with_state(db)
        .fallback_service(ServeDir::new("web/dist").precompressed_gzip());
    let addr = env::var("GAME_ADDR").unwrap_or_else(|_| "127.0.0.1:3100".into());
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    println!("Biển Vô Tận http://{addr}");
    axum::serve(listener, app).await?;
    Ok(())
}
