use std::{
    error::Error,
    fmt::{self, Display, Formatter},
    net::SocketAddr,
};

use config::{Config, Environment};
use serde::Deserialize;

#[derive(Clone, Debug)]
pub struct AppConfig {
    pub api_bind: String,
    pub app_name: String,
    pub app_env: String,
    pub database_url: String,
    pub auth_jwt_secret: String,
    pub auth_token_ttl_seconds: i64,
    pub auth_cookie_secure: bool,
}

impl AppConfig {
    pub fn from_env() -> Result<Self, AppConfigError> {
        dotenvy::dotenv().ok();

        let settings = Config::builder()
            .set_default("api_bind", "0.0.0.0:8080")
            .map_err(|source| AppConfigError::InvalidEnvironment(source.to_string()))?
            .set_default("app_name", "mikanote")
            .map_err(|source| AppConfigError::InvalidEnvironment(source.to_string()))?
            .set_default("app_env", "development")
            .map_err(|source| AppConfigError::InvalidEnvironment(source.to_string()))?
            .set_default("auth_token_ttl_seconds", 60 * 60 * 24 * 7)
            .map_err(|source| AppConfigError::InvalidEnvironment(source.to_string()))?
            .add_source(Environment::default())
            .build()
            .map_err(|source| AppConfigError::InvalidEnvironment(source.to_string()))?;

        let raw: RawAppConfig = settings
            .try_deserialize()
            .map_err(|source| AppConfigError::InvalidEnvironment(source.to_string()))?;

        raw.try_into()
    }
}

#[derive(Debug, Deserialize)]
struct RawAppConfig {
    api_bind: String,
    app_name: String,
    app_env: String,
    database_url: String,
    auth_jwt_secret: String,
    auth_token_ttl_seconds: i64,
    auth_cookie_secure: Option<bool>,
}

impl TryFrom<RawAppConfig> for AppConfig {
    type Error = AppConfigError;

    fn try_from(raw: RawAppConfig) -> Result<Self, Self::Error> {
        raw.api_bind
            .parse::<SocketAddr>()
            .map_err(|_| AppConfigError::InvalidField {
                field: "API_BIND",
                message: "must be a valid socket address such as 0.0.0.0:8080".to_owned(),
            })?;

        if raw.app_name.trim().is_empty() {
            return Err(AppConfigError::InvalidField {
                field: "APP_NAME",
                message: "must not be empty".to_owned(),
            });
        }

        if raw.app_env.trim().is_empty() {
            return Err(AppConfigError::InvalidField {
                field: "APP_ENV",
                message: "must not be empty".to_owned(),
            });
        }

        if raw.database_url.trim().is_empty() {
            return Err(AppConfigError::InvalidField {
                field: "DATABASE_URL",
                message: "must not be empty".to_owned(),
            });
        }

        let auth_jwt_secret = raw.auth_jwt_secret.trim().to_owned();

        if auth_jwt_secret.len() < 32 {
            return Err(AppConfigError::InvalidField {
                field: "AUTH_JWT_SECRET",
                message: "must be at least 32 characters".to_owned(),
            });
        }

        if raw.auth_token_ttl_seconds <= 0 {
            return Err(AppConfigError::InvalidField {
                field: "AUTH_TOKEN_TTL_SECONDS",
                message: "must be greater than zero".to_owned(),
            });
        }

        let auth_cookie_secure = raw
            .auth_cookie_secure
            .unwrap_or_else(|| raw.app_env.eq_ignore_ascii_case("production"));

        Ok(AppConfig {
            api_bind: raw.api_bind,
            app_name: raw.app_name,
            app_env: raw.app_env,
            database_url: raw.database_url,
            auth_jwt_secret,
            auth_token_ttl_seconds: raw.auth_token_ttl_seconds,
            auth_cookie_secure,
        })
    }
}

#[derive(Debug)]
pub enum AppConfigError {
    InvalidEnvironment(String),
    InvalidField {
        field: &'static str,
        message: String,
    },
}

impl Display for AppConfigError {
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidEnvironment(message) => {
                write!(f, "failed to deserialize environment: {message}")
            }
            Self::InvalidField { field, message } => {
                write!(f, "invalid {field}: {message}")
            }
        }
    }
}

impl Error for AppConfigError {}
