use crate::{
    App,
    api::{Error, internal},
};
use axum::{
    Json,
    extract::State,
    http::{HeaderMap, StatusCode, header},
};
use hmac::{Hmac, Mac};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    sync::Mutex,
    time::{Duration, Instant},
};

const INVALID: Error = (
    StatusCode::UNAUTHORIZED,
    "Mã không đúng hoặc đã hết hiệu lực",
);
const DAYS: i32 = 30;
type Response = ([(header::HeaderName, String); 1], Json<Option<Session>>);

// One small single-instance service behind Funnel. Do not trust forwarded IPs.
pub struct Budget(Mutex<(Instant, u32)>);

impl Budget {
    pub fn new() -> Self {
        Self(Mutex::new((Instant::now(), 0)))
    }
    fn allow(&self, limit: u32) -> bool {
        let Ok(mut window) = self.0.lock() else {
            return false;
        };
        if window.0.elapsed() >= Duration::from_secs(60) {
            *window = (Instant::now(), 0);
        }
        if window.1 >= limit {
            return false;
        }
        window.1 += 1;
        true
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Login {
    code: String,
}

#[derive(Serialize)]
pub struct Session {
    account: i64,
    // Public per-session binding. Old tabs must not follow a replacement cookie.
    binding: String,
}

fn session(account: i64, hash: &[u8]) -> Session {
    Session {
        account,
        binding: hex::encode(&hash[..16]),
    }
}

fn cookie(app: &App, value: &str) -> [(header::HeaderName, String); 1] {
    let secure = if app.local { "" } else { "; Secure" };
    let ttl = if value.is_empty() { 0 } else { DAYS * 86400 };
    [(
        header::SET_COOKIE,
        format!(
            "{}={value}; Path=/; Max-Age={ttl}; HttpOnly; SameSite=Strict{secure}",
            app.cookie_name()
        ),
    )]
}
impl App {
    fn cookie_name(&self) -> &'static str {
        if self.local {
            "vww-local"
        } else {
            "__Host-vww"
        }
    }
}

fn token_hash(app: &App, headers: &HeaderMap) -> Option<[u8; 32]> {
    let token = headers
        .get(header::COOKIE)?
        .to_str()
        .ok()?
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(name, _)| *name == app.cookie_name())?
        .1;
    let mut raw = [0u8; 32];
    hex::decode_to_slice(token, &mut raw).ok()?;
    Some(Sha256::digest(raw).into())
}

async fn identify(app: &App, headers: &HeaderMap) -> Result<Option<Session>, Error> {
    let Some(hash) = token_hash(app, headers) else {
        return Ok(None);
    };
    let id: Option<i64> = sqlx::query_scalar(
        "SELECT a.id FROM sessions s JOIN accounts a ON a.id=s.account_id
         WHERE s.token_hash=$1 AND s.expires_at>now() AND a.disabled_at IS NULL",
    )
    .bind(hash.as_slice())
    .fetch_optional(&app.db)
    .await
    .map_err(internal)?;
    Ok(id.map(|id| session(id, &hash)))
}

pub async fn current(
    State(app): State<App>,
    headers: HeaderMap,
) -> Result<Json<Option<Session>>, Error> {
    Ok(Json(identify(&app, &headers).await?))
}

pub async fn require(app: &App, headers: &HeaderMap) -> Result<i64, Error> {
    let active = identify(app, headers).await?.ok_or(INVALID)?;
    if headers.get("x-vww-session").and_then(|v| v.to_str().ok()) != Some(&active.binding) {
        return Err(INVALID);
    }
    Ok(active.account)
}

// Only configured DEV servers can resolve short codes. The database alone
// does not contain the key. Rotation and disabling use the same account row.
pub struct TestLogin {
    key: [u8; 32],
    budget: Budget,
}

impl TestLogin {
    pub fn load(role: &str, path: &std::path::Path) -> std::io::Result<Option<Self>> {
        use std::io::{Error, ErrorKind};
        if role != "dev" {
            return Ok(None);
        }
        let bytes = match std::fs::read(path) {
            Ok(bytes) => bytes,
            Err(e) if e.kind() == ErrorKind::NotFound => return Ok(None),
            Err(e) => return Err(e),
        };
        let key = bytes
            .try_into()
            .map_err(|_| Error::new(ErrorKind::InvalidData, "Invalid DEV test key"))?;
        Ok(Some(Self {
            key,
            budget: Budget::new(),
        }))
    }

    fn digest(&self, compact: &str) -> Result<[u8; 32], Error> {
        if !self.budget.allow(5) {
            return Err((StatusCode::TOO_MANY_REQUESTS, "Thử lại sau một phút"));
        }
        let mut mac = Hmac::<Sha256>::new_from_slice(&self.key).map_err(|_| INVALID)?;
        mac.update(b"vww/dev/test-login/v1:");
        mac.update(compact.to_ascii_lowercase().as_bytes());
        Ok(mac.finalize().into_bytes().into())
    }
}

fn code_hash(code: &str, test_login: Option<&TestLogin>) -> Result<[u8; 32], Error> {
    let compact: String = code
        .chars()
        .filter(|c| *c != '-' && !c.is_ascii_whitespace())
        .collect();
    if compact.len() == 7 && compact.bytes().all(|c| c.is_ascii_hexdigit()) {
        return test_login.ok_or(INVALID)?.digest(&compact);
    }
    let mut raw = [0u8; 16];
    hex::decode_to_slice(compact, &mut raw).map_err(|_| INVALID)?;
    Ok(Sha256::digest(raw).into())
}

pub async fn login(
    State(app): State<App>,
    headers: HeaderMap,
    Json(body): Json<Login>,
) -> Result<Response, Error> {
    if !app.budget.allow(60) {
        return Err((StatusCode::TOO_MANY_REQUESTS, "Thử lại sau một phút"));
    }
    let code = code_hash(&body.code, app.test_login.as_deref())?;
    let mut raw = [0u8; 32];
    getrandom::fill(&mut raw).map_err(internal)?;
    let hash = Sha256::digest(raw);
    let mut tx = app.db.begin().await.map_err(internal)?;
    let id: i64 = sqlx::query_scalar(
        "SELECT id FROM accounts WHERE code_hash=$1 AND disabled_at IS NULL FOR UPDATE",
    )
    .bind(code.as_slice())
    .fetch_optional(&mut *tx)
    .await
    .map_err(internal)?
    .ok_or(INVALID)?;
    sqlx::query(
        "DELETE FROM sessions WHERE expires_at<=now() OR token_hash=$1 OR token_hash IN
        (SELECT token_hash FROM sessions WHERE account_id=$2 ORDER BY created_at DESC OFFSET 7)",
    )
    .bind(token_hash(&app, &headers).as_ref().map(|h| h.as_slice()))
    .bind(id)
    .execute(&mut *tx)
    .await
    .map_err(internal)?;
    sqlx::query("INSERT INTO sessions(token_hash,account_id,expires_at) VALUES($1,$2,now()+make_interval(days=>$3))")
        .bind(hash.as_slice()).bind(id).bind(DAYS).execute(&mut *tx).await.map_err(internal)?;
    tx.commit().await.map_err(internal)?;
    Ok((
        cookie(&app, &hex::encode(raw)),
        Json(Some(session(id, &hash))),
    ))
}

pub async fn logout(State(app): State<App>, headers: HeaderMap) -> Result<Response, Error> {
    require(&app, &headers).await?;
    let hash = token_hash(&app, &headers).ok_or(INVALID)?;
    sqlx::query("DELETE FROM sessions WHERE token_hash=$1")
        .bind(hash.as_slice())
        .execute(&app.db)
        .await
        .map_err(internal)?;
    Ok((cookie(&app, ""), Json(None)))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn short_codes_require_configured_dev_and_have_a_separate_limit() {
        let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml");
        assert!(TestLogin::load("local", &path).unwrap().is_none());
        assert!(TestLogin::load("production", &path).unwrap().is_none());
        assert!(TestLogin::load("dev", &path).is_err());
        assert!(
            TestLogin::load("dev", &path.with_extension("missing"))
                .unwrap()
                .is_none()
        );
        let login = TestLogin {
            key: [42; 32],
            budget: Budget::new(),
        };
        let short = hex::encode([0xab; 4]);
        let code = &short[..7];
        assert_eq!(code_hash(code, None), Err(INVALID));
        assert_eq!(code_hash(&short, Some(&login)), Err(INVALID));
        assert_eq!(code_hash("abcdefg", Some(&login)), Err(INVALID));
        let expected = code_hash(code, Some(&login)).unwrap();
        for _ in 0..4 {
            assert_eq!(code_hash(&code.to_uppercase(), Some(&login)), Ok(expected));
        }
        assert_eq!(
            code_hash(code, Some(&login)).unwrap_err().0,
            StatusCode::TOO_MANY_REQUESTS
        );
        let regular = hex::encode([0xbb; 16]);
        assert_eq!(code_hash(&regular, Some(&login)), code_hash(&regular, None));
    }

    #[test]
    fn grouped_codes_are_case_insensitive_and_fixed_size() {
        let code = hex::encode([0xab; 16]);
        assert_eq!(
            code_hash(&code, None),
            code_hash(
                &format!("{}-{}", &code[..8], code[8..].to_uppercase()),
                None
            )
        );
        assert!(code_hash(&code[1..], None).is_err());
        assert!(code_hash(" ", None).is_err());
    }
}
