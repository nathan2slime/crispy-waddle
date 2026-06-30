use actix_web::{HttpRequest, HttpResponse, web};
use sea_orm::DatabaseConnection;
use uuid::Uuid;

use crate::{
    auth::{AuthConfig, tokens},
    http::ApiError,
    i18n::{Language, localize_message, request_language},
};

use super::{
    dto::{CreateTaskRequest, ListTasksQuery, TaskListResponse, TaskResponse, UpdateTaskRequest},
    service::{self, TaskServiceError},
};

#[utoipa::path(
    get,
    path = "/api/v1/tasks",
    tag = "Tasks",
    operation_id = "listTasks",
    summary = "List authenticated user tasks",
    params(ListTasksQuery),
    responses(
        (status = 200, description = "Tasks returned.", body = TaskListResponse),
        (status = 400, description = "Invalid query parameters.", body = crate::http::ErrorResponse),
        (status = 401, description = "Missing or invalid session.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn list_tasks(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
    query: web::Query<ListTasksQuery>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let user_id = authenticated_user_id(&request, auth_config.get_ref(), language)?;
    let tasks = service::list_tasks(db.get_ref(), user_id, query.into_inner())
        .await
        .map_err(|error| map_task_service_error(error, request.path(), language))?;
    let items = tasks.iter().map(TaskResponse::from).collect();

    Ok(HttpResponse::Ok().json(TaskListResponse { items }))
}

#[utoipa::path(
    post,
    path = "/api/v1/tasks",
    tag = "Tasks",
    operation_id = "createTask",
    summary = "Create a task for the authenticated user",
    request_body = CreateTaskRequest,
    responses(
        (status = 201, description = "Task created.", body = TaskResponse),
        (status = 400, description = "Invalid task data.", body = crate::http::ErrorResponse),
        (status = 401, description = "Missing or invalid session.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn create_task(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
    body: web::Json<CreateTaskRequest>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let user_id = authenticated_user_id(&request, auth_config.get_ref(), language)?;
    let task = service::create_task(db.get_ref(), user_id, body.into_inner())
        .await
        .map_err(|error| map_task_service_error(error, request.path(), language))?;

    Ok(HttpResponse::Created().json(TaskResponse::from(&task)))
}

#[utoipa::path(
    patch,
    path = "/api/v1/tasks/{task_id}",
    tag = "Tasks",
    operation_id = "updateTask",
    summary = "Update an authenticated user task",
    params(("task_id" = String, Path, description = "Task identifier")),
    request_body = UpdateTaskRequest,
    responses(
        (status = 200, description = "Task updated.", body = TaskResponse),
        (status = 400, description = "Invalid task data.", body = crate::http::ErrorResponse),
        (status = 401, description = "Missing or invalid session.", body = crate::http::ErrorResponse),
        (status = 404, description = "Task not found.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn update_task(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
    path: web::Path<Uuid>,
    body: web::Json<UpdateTaskRequest>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let user_id = authenticated_user_id(&request, auth_config.get_ref(), language)?;
    let task = service::update_task(db.get_ref(), path.into_inner(), user_id, body.into_inner())
        .await
        .map_err(|error| map_task_service_error(error, request.path(), language))?;

    Ok(HttpResponse::Ok().json(TaskResponse::from(&task)))
}

#[utoipa::path(
    delete,
    path = "/api/v1/tasks/{task_id}",
    tag = "Tasks",
    operation_id = "deleteTask",
    summary = "Delete an authenticated user task",
    params(("task_id" = String, Path, description = "Task identifier")),
    responses(
        (status = 204, description = "Task deleted."),
        (status = 401, description = "Missing or invalid session.", body = crate::http::ErrorResponse),
        (status = 404, description = "Task not found.", body = crate::http::ErrorResponse),
        (status = 500, description = "Unexpected server error.", body = crate::http::ErrorResponse)
    )
)]
pub async fn delete_task(
    request: HttpRequest,
    db: web::Data<DatabaseConnection>,
    auth_config: web::Data<AuthConfig>,
    path: web::Path<Uuid>,
) -> Result<HttpResponse, ApiError> {
    let language = request_language(&request);
    let user_id = authenticated_user_id(&request, auth_config.get_ref(), language)?;
    service::delete_task(db.get_ref(), path.into_inner(), user_id)
        .await
        .map_err(|error| map_task_service_error(error, request.path(), language))?;

    Ok(HttpResponse::NoContent().finish())
}

fn authenticated_user_id(
    request: &HttpRequest,
    auth_config: &AuthConfig,
    language: Language,
) -> Result<Uuid, ApiError> {
    let token = tokens::token_from_request(request).ok_or_else(|| {
        ApiError::unauthorized(
            localize_message("authentication is required", language),
            request.path(),
        )
    })?;

    tokens::verify_token(&token, auth_config).map_err(|_| {
        ApiError::unauthorized(
            localize_message("authentication is required", language),
            request.path(),
        )
    })
}

fn map_task_service_error(error: TaskServiceError, path: &str, language: Language) -> ApiError {
    match error {
        TaskServiceError::Validation(message) => {
            ApiError::bad_request(localize_message(message, language), path)
        }
        TaskServiceError::TaskNotFound => {
            ApiError::not_found(localize_message("task was not found", language), path)
        }
        TaskServiceError::Storage(message) => {
            log::error!("task service error: {message}");
            ApiError::internal_server_error(localize_message("task service failed", language), path)
        }
    }
}
