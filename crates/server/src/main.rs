mod api;
mod auth;
use api::{start, update};
use axum::{Router, routing::get};
use simulation::Balance;
use std::{env, sync::Arc};
use tower_http::services::ServeDir;

#[derive(Clone)]
struct App {
    db: sqlx::PgPool,
    local: bool,
    review: bool,
    budget: Arc<auth::Budget>,
    test_login: Option<Arc<auth::TestLogin>>,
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
    let addr = match role.as_str() {
        "dev" => "127.0.0.1:19091".into(),
        "production" => "127.0.0.1:19092".into(),
        "local" => env::var("GAME_ADDR").unwrap_or_else(|_| "127.0.0.1:3100".into()),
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
        [flag, copy] if flag == "--check-db" => {
            let db = storage::open(&role, Some(copy)).await?;
            println!(
                "Validated {} saves ({role})",
                storage::check_all(&db, &role).await?
            );
            db.close().await;
            return Ok(());
        }
        [] => (),
        _ => return Err("Usage: server [--check-db COPY]".into()),
    }
    let db = storage::open(&role, None).await?;
    use axum::{
        extract::DefaultBodyLimit,
        http::{HeaderValue, header},
        routing::post,
    };
    let review = role == "dev";
    let api = Router::new()
        .route("/session", get(auth::current))
        .route("/login", post(auth::login))
        .route("/logout", post(auth::logout))
        .route("/world", get(start).post(update))
        .layer(DefaultBodyLimit::max(4096))
        .layer(tower_http::set_header::SetResponseHeaderLayer::overriding(
            header::CACHE_CONTROL,
            HeaderValue::from_static("no-store"),
        ))
        .with_state(App {
            db,
            rules,
            review,
            local: role == "local",
            budget: Arc::new(auth::Budget::new()),
            test_login: auth::TestLogin::load(
                &role,
                std::path::Path::new("/var/lib/vuswaterworld-dev/test-login.key"),
            )?
            .map(Arc::new),
        });
    let app = Router::new()
        .nest("/api", api)
        .fallback_service(ServeDir::new("web/dist").precompressed_gzip());
    let app = if review {
        app.nest_service(
            "/test/info",
            ServeDir::new("web/review/dist").precompressed_gzip(),
        )
    } else {
        app
    };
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
