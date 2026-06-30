use std::{
    fmt::{self, Display, Formatter},
    time::{SystemTime, UNIX_EPOCH},
};

use actix_web::{
    HttpRequest,
    cookie::{Cookie, SameSite, time::Duration},
    http::header,
};
use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation, decode, encode};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use super::config::AuthConfig;

pub const AUTH_COOKIE_NAME: &str = "mikanote_session";

#[derive(Debug, Deserialize, Serialize)]
struct AuthClaims {
    sub: String,
    exp: usize,
    iat: usize,
}

pub fn issue_token(user_id: Uuid, config: &AuthConfig) -> Result<String, TokenError> {
    let issued_at = unix_timestamp()?;
    let expires_at = issued_at
        .checked_add(config.token_ttl_seconds as u64)
        .ok_or_else(|| TokenError::new("token expiration overflow"))?;

    let claims = AuthClaims {
        sub: user_id.to_string(),
        iat: issued_at as usize,
        exp: expires_at as usize,
    };

    encode(
        &Header::new(Algorithm::HS256),
        &claims,
        &EncodingKey::from_secret(config.jwt_secret.as_bytes()),
    )
    .map_err(|error| TokenError::new(error.to_string()))
}

pub fn verify_token(token: &str, config: &AuthConfig) -> Result<Uuid, TokenError> {
    let token_data = decode::<AuthClaims>(
        token,
        &DecodingKey::from_secret(config.jwt_secret.as_bytes()),
        &Validation::new(Algorithm::HS256),
    )
    .map_err(|error| TokenError::new(error.to_string()))?;

    Uuid::parse_str(&token_data.claims.sub).map_err(|error| TokenError::new(error.to_string()))
}

pub fn token_from_request(request: &HttpRequest) -> Option<String> {
    bearer_token_from_request(request).or_else(|| {
        request
            .cookie(AUTH_COOKIE_NAME)
            .map(|cookie| cookie.value().to_owned())
    })
}

pub fn session_cookie(token: &str, config: &AuthConfig) -> Cookie<'static> {
    Cookie::build(AUTH_COOKIE_NAME, token.to_owned())
        .path("/")
        .http_only(true)
        .secure(config.cookie_secure)
        .same_site(SameSite::Lax)
        .max_age(Duration::seconds(config.token_ttl_seconds))
        .finish()
}

pub fn expired_session_cookie(config: &AuthConfig) -> Cookie<'static> {
    Cookie::build(AUTH_COOKIE_NAME, "")
        .path("/")
        .http_only(true)
        .secure(config.cookie_secure)
        .same_site(SameSite::Lax)
        .max_age(Duration::seconds(0))
        .finish()
}

fn bearer_token_from_request(request: &HttpRequest) -> Option<String> {
    let header_value = request
        .headers()
        .get(header::AUTHORIZATION)?
        .to_str()
        .ok()?;
    let token = header_value.strip_prefix("Bearer ")?.trim();

    if token.is_empty() {
        None
    } else {
        Some(token.to_owned())
    }
}

fn unix_timestamp() -> Result<u64, TokenError> {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_secs())
        .map_err(|error| TokenError::new(error.to_string()))
}

#[derive(Debug)]
pub struct TokenError {
    message: String,
}

impl TokenError {
    fn new(message: impl Into<String>) -> Self {
        Self {
            message: message.into(),
        }
    }
}

impl Display for TokenError {
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.message)
    }
}

impl std::error::Error for TokenError {}

#[cfg(test)]
mod tests {
    use uuid::Uuid;

    use super::{issue_token, verify_token};
    use crate::auth::AuthConfig;

    #[test]
    fn issued_token_resolves_to_original_user_id() {
        let config = AuthConfig::new(
            "test-secret-with-more-than-thirty-two-characters".to_owned(),
            60,
            false,
        );
        let user_id = Uuid::new_v4();
        let token = issue_token(user_id, &config).expect("token should be issued");

        let verified_user_id = verify_token(&token, &config).expect("token should verify");

        assert_eq!(verified_user_id, user_id);
    }
}
