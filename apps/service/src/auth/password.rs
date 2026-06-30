use std::fmt::{self, Display, Formatter};

use argon2::{
    Argon2, PasswordHash, PasswordHasher, PasswordVerifier,
    password_hash::{Error as PasswordHashError, SaltString},
};
use rand_core::OsRng;

pub fn hash_password(password: &str) -> Result<String, PasswordError> {
    let salt = SaltString::generate(&mut OsRng);
    let password_hash = Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map_err(PasswordError::from)?;

    Ok(password_hash.to_string())
}

pub fn verify_password(password: &str, password_hash: &str) -> Result<bool, PasswordError> {
    let parsed_hash = PasswordHash::new(password_hash).map_err(PasswordError::from)?;

    match Argon2::default().verify_password(password.as_bytes(), &parsed_hash) {
        Ok(()) => Ok(true),
        Err(PasswordHashError::Password) => Ok(false),
        Err(error) => Err(PasswordError::from(error)),
    }
}

#[derive(Debug)]
pub struct PasswordError {
    message: String,
}

impl PasswordError {
    fn new(message: impl Into<String>) -> Self {
        Self {
            message: message.into(),
        }
    }
}

impl Display for PasswordError {
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.message)
    }
}

impl std::error::Error for PasswordError {}

impl From<PasswordHashError> for PasswordError {
    fn from(error: PasswordHashError) -> Self {
        Self::new(error.to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::{hash_password, verify_password};

    #[test]
    fn hashed_password_verifies_original_secret() {
        let hash = hash_password("correct-horse-battery-staple")
            .expect("password should hash successfully");

        assert!(
            verify_password("correct-horse-battery-staple", &hash)
                .expect("password verification should succeed")
        );
        assert!(
            !verify_password("wrong-password", &hash)
                .expect("password verification should not fail")
        );
    }
}
