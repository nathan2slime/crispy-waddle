use actix_web::{HttpRequest, HttpResponse, web};
use sea_orm::DatabaseConnection;

use crate::{
    http::ApiError,
    i18n::{Language, localize_message, request_language},
};

use super::{
    AuthConfig,
    dto::{AuthResponse, CurrentUserResponse, LoginRequest, MessageResponse, RegisterRequest},
    service::{self, AuthServiceError},
    tokens,
};

#[utoipa::path(
    post,
    path = "/api/v1/auth/register",
    tag = "Auth",
    operation_id = "registerUser",
    summary = "Create a user account",
    request_body = RegisterRequest,
    responses(
        (status = 201, description = "User account created and authenticated.", body = AuthResponse),
        (status = 400, description = "Invalid registration data.", body = crate::http::ErrorResponse),
        (status = 409, description = "Email already registered.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn register(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
    body: web::Json<RegisterRequest>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let user = service::register_user(db.get_ref(), body.into_inner())
        .await
        .map_err(|error| map_auth_service_error(error, request.path(), language))?;
    let token = tokens::issue_token(user.id, auth_config.get_ref()).map_err(|error| {
        log::error!("failed to issue auth token: {error}");
        ApiError::internal_server_error(
            localize_message("failed to create session", language),
            request.path(),
        )
    })?;

    Ok(HttpResponse::Created()
        .cookie(tokens::session_cookie(&token, auth_config.get_ref()))
        .json(AuthResponse::from_user(&user)))
}

#[utoipa::path(
    post,
    path = "/api/v1/auth/login",
    tag = "Auth",
    operation_id = "loginUser",
    summary = "Authenticate a user",
    request_body = LoginRequest,
    responses(
        (status = 200, description = "User authenticated.", body = AuthResponse),
        (status = 400, description = "Invalid login data.", body = crate::http::ErrorResponse),
        (status = 401, description = "Invalid email or password.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn login(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
    body: web::Json<LoginRequest>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let user = service::authenticate_user(db.get_ref(), body.into_inner())
        .await
        .map_err(|error| map_auth_service_error(error, request.path(), language))?;
    let token = tokens::issue_token(user.id, auth_config.get_ref()).map_err(|error| {
        log::error!("failed to issue auth token: {error}");
        ApiError::internal_server_error(
            localize_message("failed to create session", language),
            request.path(),
        )
    })?;

    Ok(HttpResponse::Ok()
        .cookie(tokens::session_cookie(&token, auth_config.get_ref()))
        .json(AuthResponse::from_user(&user)))
}

#[utoipa::path(
    post,
    path = "/api/v1/auth/logout",
    tag = "Auth",
    operation_id = "logoutUser",
    summary = "Clear the current user session",
    responses((status = 200, description = "Session cleared.", body = MessageResponse))
)]
pub async fn logout(request: HttpRequest, auth_config: web::Data<AuthConfig>) -> HttpResponse {
    let language = request_language(&request);

    HttpResponse::Ok()
        .cookie(tokens::expired_session_cookie(auth_config.get_ref()))
        .json(MessageResponse {
            message: localize_message("logged out", language),
        })
}

#[utoipa::path(
    get,
    path = "/api/v1/auth/me",
    tag = "Auth",
    operation_id = "getCurrentUser",
    summary = "Return the authenticated user profile",
    responses(
        (status = 200, description = "Current user returned.", body = CurrentUserResponse),
        (status = 401, description = "Missing or invalid session.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn me(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let token = tokens::token_from_request(&request).ok_or_else(|| {
        ApiError::unauthorized(
            localize_message("authentication is required", language),
            request.path(),
        )
    })?;
    let user_id = tokens::verify_token(&token, auth_config.get_ref()).map_err(|_| {
        ApiError::unauthorized(
            localize_message("authentication is required", language),
            request.path(),
        )
    })?;
    let user = service::find_current_user(db.get_ref(), user_id)
        .await
        .map_err(|error| map_auth_service_error(error, request.path(), language))?;

    Ok(HttpResponse::Ok().json(CurrentUserResponse::from_user(&user)))
}

fn map_auth_service_error(error: AuthServiceError, path: &str, language: Language) -> ApiError {
    match error {
        AuthServiceError::Validation(message) => {
            ApiError::bad_request(localize_message(message, language), path)
        }
        AuthServiceError::EmailAlreadyRegistered => ApiError::conflict(
            localize_message("email is already registered", language),
            path,
        ),
        AuthServiceError::InvalidCredentials | AuthServiceError::UserNotFound => {
            ApiError::unauthorized(
                localize_message("invalid email or password", language),
                path,
            )
        }
        AuthServiceError::Password(message) | AuthServiceError::Storage(message) => {
            log::error!("auth service error: {message}");
            ApiError::internal_server_error(
                localize_message("authentication service failed", language),
                path,
            )
        }
    }
}
