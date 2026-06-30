use std::fmt::{self, Display, Formatter};

use chrono::NaiveDate;
use sea_orm::DatabaseConnection;
use uuid::Uuid;

use super::{
    dto::{CreateTaskRequest, ListTasksQuery, UpdateTaskRequest},
    entity::Model as TaskModel,
    repository,
};

const MAX_TITLE_LENGTH: usize = 40;
const MAX_DESCRIPTION_LENGTH: usize = 5_000;
const DEFAULT_TASK_COLOR: &str = "#F8E7D2";
const VALID_TASK_STATUSES: [&str; 4] = ["pending", "in_progress", "completed", "canceled"];

pub async fn list_tasks(
    db: &DatabaseConnection,
    user_id: Uuid,
    query: ListTasksQuery,
) -> Result<Vec<TaskModel>, TaskServiceError> {
    let start_date = parse_optional_date(query.start_date.as_deref(), "startDate")?;
    let end_date = parse_optional_date(query.end_date.as_deref(), "endDate")?;

    if let (Some(start_date), Some(end_date)) = (start_date, end_date)
        && start_date > end_date
    {
        return Err(TaskServiceError::Validation(
            "startDate must be before or equal to endDate".to_owned(),
        ));
    }

    repository::list_tasks(db, user_id, start_date, end_date)
        .await
        .map_err(TaskServiceError::storage)
}

pub async fn create_task(
    db: &DatabaseConnection,
    user_id: Uuid,
    request: CreateTaskRequest,
) -> Result<TaskModel, TaskServiceError> {
    let title = normalize_title(&request.title)?;
    let description = normalize_description(request.description.as_deref())?;
    let scheduled_date = parse_optional_date(request.scheduled_date.as_deref(), "scheduledDate")?;
    let color = normalize_color(request.color.as_deref())?.unwrap_or(DEFAULT_TASK_COLOR.to_owned());

    repository::create_task(db, user_id, title, description, scheduled_date, color)
        .await
        .map_err(TaskServiceError::storage)
}

pub async fn update_task(
    db: &DatabaseConnection,
    task_id: Uuid,
    user_id: Uuid,
    request: UpdateTaskRequest,
) -> Result<TaskModel, TaskServiceError> {
    let title = normalize_title(&request.title)?;
    let description = normalize_description(request.description.as_deref())?;
    let scheduled_date = parse_optional_date(request.scheduled_date.as_deref(), "scheduledDate")?;
    let status = normalize_status(request.status.as_deref())?;
    let color = normalize_color(request.color.as_deref())?;

    repository::update_task(
        db,
        task_id,
        user_id,
        repository::UpdateTaskChanges {
            title,
            description,
            scheduled_date,
            status,
            color,
        },
    )
    .await
    .map_err(TaskServiceError::storage)?
    .ok_or(TaskServiceError::TaskNotFound)
}

pub async fn delete_task(
    db: &DatabaseConnection,
    task_id: Uuid,
    user_id: Uuid,
) -> Result<(), TaskServiceError> {
    let was_deleted = repository::delete_task(db, task_id, user_id)
        .await
        .map_err(TaskServiceError::storage)?;

    if was_deleted {
        Ok(())
    } else {
        Err(TaskServiceError::TaskNotFound)
    }
}

fn normalize_title(title: &str) -> Result<String, TaskServiceError> {
    let normalized_title = title.trim();

    if normalized_title.is_empty() {
        return Err(TaskServiceError::Validation(
            "title must not be empty".to_owned(),
        ));
    }

    if normalized_title.chars().count() > MAX_TITLE_LENGTH {
        return Err(TaskServiceError::Validation(format!(
            "title must be at most {MAX_TITLE_LENGTH} characters"
        )));
    }

    Ok(normalized_title.to_owned())
}

fn normalize_description(description: Option<&str>) -> Result<Option<String>, TaskServiceError> {
    let Some(description) = description else {
        return Ok(None);
    };
    let normalized_description = description.trim();

    if normalized_description.is_empty() {
        return Ok(None);
    }

    if normalized_description.chars().count() > MAX_DESCRIPTION_LENGTH {
        return Err(TaskServiceError::Validation(format!(
            "description must be at most {MAX_DESCRIPTION_LENGTH} characters"
        )));
    }

    Ok(Some(normalized_description.to_owned()))
}

fn parse_optional_date(
    value: Option<&str>,
    field_name: &str,
) -> Result<Option<NaiveDate>, TaskServiceError> {
    let Some(value) = value else {
        return Ok(None);
    };
    let normalized_value = value.trim();

    if normalized_value.is_empty() {
        return Ok(None);
    }

    NaiveDate::parse_from_str(normalized_value, "%Y-%m-%d")
        .map(Some)
        .map_err(|_| {
            TaskServiceError::Validation(format!("{field_name} must use YYYY-MM-DD format"))
        })
}

fn normalize_status(status: Option<&str>) -> Result<Option<String>, TaskServiceError> {
    let Some(status) = status else {
        return Ok(None);
    };
    let normalized_status = status.trim();

    if VALID_TASK_STATUSES.contains(&normalized_status) {
        return Ok(Some(normalized_status.to_owned()));
    }

    Err(TaskServiceError::Validation(
        "status must be pending, in_progress, completed, or canceled".to_owned(),
    ))
}

fn normalize_color(color: Option<&str>) -> Result<Option<String>, TaskServiceError> {
    let Some(color) = color else {
        return Ok(None);
    };
    let normalized_color = color.trim();

    if normalized_color.len() == 7
        && normalized_color.starts_with('#')
        && normalized_color
            .chars()
            .skip(1)
            .all(|char| char.is_ascii_hexdigit())
    {
        return Ok(Some(normalized_color.to_uppercase()));
    }

    Err(TaskServiceError::Validation(
        "color must be a #RRGGBB hex value".to_owned(),
    ))
}

#[derive(Debug)]
pub enum TaskServiceError {
    Validation(String),
    TaskNotFound,
    Storage(String),
}

impl TaskServiceError {
    fn storage(error: impl ToString) -> Self {
        Self::Storage(error.to_string())
    }
}

impl Display for TaskServiceError {
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        match self {
            Self::Validation(message) => write!(f, "{message}"),
            Self::TaskNotFound => write!(f, "task was not found"),
            Self::Storage(message) => write!(f, "storage error: {message}"),
        }
    }
}

impl std::error::Error for TaskServiceError {}

#[cfg(test)]
mod tests {
    use super::{
        normalize_color, normalize_description, normalize_status, normalize_title,
        parse_optional_date,
    };

    #[test]
    fn title_normalization_trims_whitespace() {
        let title = normalize_title("  Plan weekly review  ").expect("title should be valid");

        assert_eq!(title, "Plan weekly review");
    }

    #[test]
    fn title_validation_rejects_blank_values() {
        assert!(normalize_title("   ").is_err());
    }

    #[test]
    fn title_validation_rejects_values_over_max_length() {
        assert!(normalize_title(&"a".repeat(41)).is_err());
    }

    #[test]
    fn description_normalization_omits_blank_values() {
        let description = normalize_description(Some("   ")).expect("description should parse");

        assert_eq!(description, None);
    }

    #[test]
    fn date_parser_accepts_iso_dates() {
        let date = parse_optional_date(Some("2026-06-29"), "scheduledDate")
            .expect("date should parse")
            .expect("date should exist");

        assert_eq!(date.to_string(), "2026-06-29");
    }

    #[test]
    fn status_normalization_accepts_completed() {
        let status = normalize_status(Some("completed"))
            .expect("status should parse")
            .expect("status should exist");

        assert_eq!(status, "completed");
    }

    #[test]
    fn color_normalization_accepts_hex_values() {
        let color = normalize_color(Some("#dff7e8"))
            .expect("color should parse")
            .expect("color should exist");

        assert_eq!(color, "#DFF7E8");
    }
}
