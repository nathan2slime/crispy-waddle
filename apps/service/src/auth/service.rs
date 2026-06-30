use std::fmt::{self, Display, Formatter};

use sea_orm::DatabaseConnection;
use uuid::Uuid;

use super::{
    dto::{LoginRequest, RegisterRequest},
    entity::Model as UserModel,
    password, repository,
};

const MIN_PASSWORD_LENGTH: usize = 8;
const MAX_NAME_LENGTH: usize = 120;

pub async fn register_user(
    db: &DatabaseConnection,
    request: RegisterRequest,
) -> Result<UserModel, AuthServiceError> {
    let name = normalize_name(&request.name)?;
    let email = normalize_email(&request.email)?;
    validate_password(&request.password)?;

    let existing_user = repository::find_user_by_email(db, &email)
        .await
        .map_err(AuthServiceError::storage)?;

    if existing_user.is_some() {
        return Err(AuthServiceError::EmailAlreadyRegistered);
    }

    let password_hash =
        password::hash_password(&request.password).map_err(AuthServiceError::password)?;

    match repository::create_user(db, name, email, password_hash).await {
        Ok(user) => Ok(user),
        Err(error) if is_unique_email_error(&error) => {
            Err(AuthServiceError::EmailAlreadyRegistered)
        }
        Err(error) => Err(AuthServiceError::storage(error)),
    }
}

pub async fn authenticate_user(
    db: &DatabaseConnection,
    request: LoginRequest,
) -> Result<UserModel, AuthServiceError> {
    let email = normalize_email(&request.email)?;

    if request.password.trim().is_empty() {
        return Err(AuthServiceError::Validation(
            "password must not be empty".to_owned(),
        ));
    }

    let Some(user) = repository::find_user_by_email(db, &email)
        .await
        .map_err(AuthServiceError::storage)?
    else {
        return Err(AuthServiceError::InvalidCredentials);
    };

    let is_valid_password = password::verify_password(&request.password, &user.password_hash)
        .map_err(AuthServiceError::password)?;

    if !is_valid_password {
        return Err(AuthServiceError::InvalidCredentials);
    }

    Ok(user)
}

pub async fn find_current_user(
    db: &DatabaseConnection,
    user_id: Uuid,
) -> Result<UserModel, AuthServiceError> {
    repository::find_user_by_id(db, user_id)
        .await
        .map_err(AuthServiceError::storage)?
        .ok_or(AuthServiceError::UserNotFound)
}

fn normalize_name(name: &str) -> Result<String, AuthServiceError> {
    let normalized_name = name.trim();

    if normalized_name.is_empty() {
        return Err(AuthServiceError::Validation(
            "name must not be empty".to_owned(),
        ));
    }

    if normalized_name.chars().count() > MAX_NAME_LENGTH {
        return Err(AuthServiceError::Validation(format!(
            "name must be at most {MAX_NAME_LENGTH} characters"
        )));
    }

    Ok(normalized_name.to_owned())
}

fn normalize_email(email: &str) -> Result<String, AuthServiceError> {
    let normalized_email = email.trim().to_lowercase();

    if normalized_email.is_empty() {
        return Err(AuthServiceError::Validation(
            "email must not be empty".to_owned(),
        ));
    }

    if !is_valid_email(&normalized_email) {
        return Err(AuthServiceError::Validation(
            "email must be a valid email address".to_owned(),
        ));
    }

    Ok(normalized_email)
}

fn validate_password(password: &str) -> Result<(), AuthServiceError> {
    if password.len() < MIN_PASSWORD_LENGTH {
        return Err(AuthServiceError::Validation(format!(
            "password must be at least {MIN_PASSWORD_LENGTH} characters"
        )));
    }

    Ok(())
}

fn is_valid_email(email: &str) -> bool {
    let Some((local, domain)) = email.split_once('@') else {
        return false;
    };

    !local.is_empty() && domain.contains('.') && !domain.starts_with('.') && !domain.ends_with('.')
}

fn is_unique_email_error(error: &sea_orm::DbErr) -> bool {
    let message = error.to_string();

    message.contains("idx-users-email-unique")
        || message.contains("users_email_key")
        || message.contains("duplicate key")
}

#[derive(Debug)]
pub enum AuthServiceError {
    Validation(String),
    EmailAlreadyRegistered,
    InvalidCredentials,
    UserNotFound,
    Password(String),
    Storage(String),
}

impl AuthServiceError {
    fn password(error: impl ToString) -> Self {
        Self::Password(error.to_string())
    }

    fn storage(error: impl ToString) -> Self {
        Self::Storage(error.to_string())
    }
}

impl Display for AuthServiceError {
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        match self {
            Self::Validation(message) => write!(f, "{message}"),
            Self::EmailAlreadyRegistered => write!(f, "email is already registered"),
            Self::InvalidCredentials => write!(f, "invalid email or password"),
            Self::UserNotFound => write!(f, "authenticated user was not found"),
            Self::Password(message) => write!(f, "password error: {message}"),
            Self::Storage(message) => write!(f, "storage error: {message}"),
        }
    }
}

impl std::error::Error for AuthServiceError {}

#[cfg(test)]
mod tests {
    use super::{is_valid_email, normalize_name};

    #[test]
    fn email_validation_accepts_simple_addresses() {
        assert!(is_valid_email("ada@example.com"));
    }

    #[test]
    fn email_validation_rejects_invalid_addresses() {
        assert!(!is_valid_email("not-an-email"));
        assert!(!is_valid_email("ada@example"));
    }

    #[test]
    fn name_normalization_trims_whitespace() {
        let name = normalize_name("  Ada Lovelace  ").expect("name should be valid");

        assert_eq!(name, "Ada Lovelace");
    }
}
