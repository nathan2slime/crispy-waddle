use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

use super::entity::Model as UserModel;

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct RegisterRequest {
    #[schema(example = "Ada Lovelace")]
    pub name: String,
    #[schema(example = "ada@example.com")]
    pub email: String,
    #[schema(example = "correct-horse-battery-staple")]
    pub password: String,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct LoginRequest {
    #[schema(example = "ada@example.com")]
    pub email: String,
    #[schema(example = "correct-horse-battery-staple")]
    pub password: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct AuthResponse {
    pub user: UserProfile,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CurrentUserResponse {
    pub user: UserProfile,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UserProfile {
    #[schema(example = "018f7d3e-828c-7c6b-bd1b-0c3d502c3c2b")]
    pub id: String,
    #[schema(example = "Ada Lovelace")]
    pub name: String,
    #[schema(example = "ada@example.com")]
    pub email: String,
    #[schema(example = "AL")]
    pub initials: String,
    #[schema(example = "https://example.com/avatar.png")]
    pub avatar_url: Option<String>,
    #[schema(example = "2026-06-27T22:00:00Z")]
    pub created_at: String,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct MessageResponse {
    #[schema(example = "logged out")]
    pub message: String,
}

impl AuthResponse {
    pub fn from_user(user: &UserModel) -> Self {
        Self {
            user: UserProfile::from(user),
        }
    }
}

impl CurrentUserResponse {
    pub fn from_user(user: &UserModel) -> Self {
        Self {
            user: UserProfile::from(user),
        }
    }
}

impl From<&UserModel> for UserProfile {
    fn from(user: &UserModel) -> Self {
        Self {
            id: user.id.to_string(),
            name: user.name.clone(),
            email: user.email.clone(),
            initials: initials_from_name(&user.name),
            avatar_url: user.avatar_url.clone(),
            created_at: user.created_at.to_rfc3339(),
        }
    }
}

pub fn initials_from_name(name: &str) -> String {
    let initials: String = name
        .split_whitespace()
        .filter_map(|part| part.chars().next())
        .take(2)
        .flat_map(char::to_uppercase)
        .collect();

    if initials.is_empty() {
        "?".to_owned()
    } else {
        initials
    }
}

#[cfg(test)]
mod tests {
    use super::initials_from_name;

    #[test]
    fn initials_use_the_first_two_name_parts() {
        assert_eq!(initials_from_name("Ada Lovelace"), "AL");
    }

    #[test]
    fn initials_fallback_when_name_is_blank() {
        assert_eq!(initials_from_name("   "), "?");
    }
}
