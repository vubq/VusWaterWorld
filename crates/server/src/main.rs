mod api;
use api::{start, update};
use axum::{Router, routing::get};
use simulation::Balance;
use std::{env, sync::Arc};
use tower_http::services::ServeDir;

#[derive(Clone)]
struct App {
    db: sqlx::SqlitePool,
    rules: Arc<Balance>,
}

fn balance(role: &str, path: &std::path::Path) -> Result<Balance, storage::Error> {
    let mut overrides = String::new();
    if role == "dev" {
        match std::fs::read_to_string(path) {
            Ok(text) => overrides = text,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => (),
            Err(e) => return Err(e.into()),
        }
    }
    Balance::load(&overrides)
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let role = env::var("GAME_ENV").unwrap_or_else(|_| "local".into());
    let (path, addr) = match role.as_str() {
        "dev" => (
            "/var/lib/vuswaterworld-dev/dev.sqlite".into(),
            "127.0.0.1:19091".into(),
        ),
        "production" => (
            "/var/lib/vuswaterworld-production/production.sqlite".into(),
            "127.0.0.1:19092".into(),
        ),
        "local" => (
            env::var("GAME_DB").unwrap_or_else(|_| "world.sqlite".into()),
            env::var("GAME_ADDR").unwrap_or_else(|_| "127.0.0.1:3100".into()),
        ),
        _ => return Err("Unknown GAME_ENV".into()),
    };

    let args = env::args().skip(1).collect::<Vec<_>>();
    if let [flag, file] = args.as_slice()
        && flag == "--check-balance"
        && role == "dev"
    {
        Balance::load(&std::fs::read_to_string(file)?)?;
        return Ok(());
    }
    let rules = Arc::new(balance(
        &role,
        std::path::Path::new("/etc/vuswaterworld-dev/balance.toml"),
    )?);
    match args.as_slice() {
        [flag, copy] if flag == "--check-db" && std::path::Path::new(copy).is_file() => {
            let db = storage::open(copy, &role).await?;
            println!(
                "Validated {} saves ({role})",
                storage::check_all(&db).await?
            );
            db.close().await;
            return Ok(());
        }
        [] => (),
        _ => return Err("Usage: server [--check-db COPY]".into()),
    }
    let db = storage::open(&path, &role).await?;
    let app = Router::new()
        .route("/api/world/{id}", get(start).post(update))
        .with_state(App { db, rules })
        .fallback_service(ServeDir::new("web/dist").precompressed_gzip());
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    println!("Thế giới nước vô tận của Vũ {role} http://{addr}");
    axum::serve(listener, app).await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn only_dev_reads_overrides() {
        let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml");
        assert!(balance("dev", &path).is_err());
        assert!(balance("production", &path).is_ok());
        assert!(balance("local", &path).is_ok());
    }
}
