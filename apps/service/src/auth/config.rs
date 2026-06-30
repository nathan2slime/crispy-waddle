#[derive(Clone, Debug)]
pub struct AuthConfig {
    pub jwt_secret: String,
    pub token_ttl_seconds: i64,
    pub cookie_secure: bool,
}

impl AuthConfig {
    pub fn new(jwt_secret: String, token_ttl_seconds: i64, cookie_secure: bool) -> Self {
        Self {
            jwt_secret,
            token_ttl_seconds,
            cookie_secure,
        }
    }
}
