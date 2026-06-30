use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

use super::entity::Model as TaskModel;

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
#[serde(rename_all = "camelCase")]
pub struct ListTasksQuery {
    #[param(example = "2026-06-01")]
    pub start_date: Option<String>,
    #[param(example = "2026-06-30")]
    pub end_date: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct CreateTaskRequest {
    #[schema(example = "Plan weekly review")]
    pub title: String,
    #[schema(example = "Collect notes and decide next actions.")]
    pub description: Option<String>,
    #[schema(example = "2026-06-29")]
    pub scheduled_date: Option<String>,
    #[schema(example = "#F8E7D2")]
    pub color: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct UpdateTaskRequest {
    #[schema(example = "Plan weekly review")]
    pub title: String,
    #[schema(example = "Collect notes and decide next actions.")]
    pub description: Option<String>,
    #[schema(example = "2026-06-29")]
    pub scheduled_date: Option<String>,
    #[schema(example = "completed")]
    pub status: Option<String>,
    #[schema(example = "#F8E7D2")]
    pub color: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TaskListResponse {
    pub items: Vec<TaskResponse>,
}

#[derive(Debug, Serialize, ToSchema)]
#[serde(rename_all = "camelCase")]
pub struct TaskResponse {
    #[schema(example = "018f7d3e-828c-7c6b-bd1b-0c3d502c3c2b")]
    pub id: String,
    #[schema(example = "Plan weekly review")]
    pub title: String,
    #[schema(example = "Collect notes and decide next actions.")]
    pub description: Option<String>,
    #[schema(example = "2026-06-29")]
    pub scheduled_date: Option<String>,
    #[schema(example = "pending")]
    pub status: String,
    #[schema(example = "medium")]
    pub priority: String,
    #[schema(example = "#F8E7D2")]
    pub color: String,
    #[schema(example = false)]
    pub is_archived: bool,
    #[schema(example = "2026-06-29T10:00:00Z")]
    pub created_at: String,
    #[schema(example = "2026-06-29T10:00:00Z")]
    pub updated_at: String,
}

impl From<&TaskModel> for TaskResponse {
    fn from(task: &TaskModel) -> Self {
        Self {
            id: task.id.to_string(),
            title: task.title.clone(),
            description: task.description.clone(),
            scheduled_date: task.scheduled_date.map(|date| date.to_string()),
            status: task.status.clone(),
            priority: task.priority.clone(),
            color: task.color.clone(),
            is_archived: task.is_archived,
            created_at: task.created_at.to_rfc3339(),
            updated_at: task.updated_at.to_rfc3339(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::UpdateTaskRequest;

    #[test]
    fn update_task_request_deserializes_status() {
        let request: UpdateTaskRequest = serde_json::from_value(serde_json::json!({
            "title": "eeae",
            "status": "completed",
            "color": "#DFF7E8"
        }))
        .expect("request should deserialize");

        assert_eq!(request.title, "eeae");
        assert_eq!(request.status.as_deref(), Some("completed"));
        assert_eq!(request.color.as_deref(), Some("#DFF7E8"));
    }
}
