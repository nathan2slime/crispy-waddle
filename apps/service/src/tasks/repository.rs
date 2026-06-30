use chrono::{NaiveDate, Utc};
use sea_orm::{
    ActiveModelTrait, ColumnTrait, Condition, DatabaseConnection, DbErr, EntityTrait,
    IntoActiveModel, Order, QueryFilter, QueryOrder, Set,
};
use uuid::Uuid;

use super::entity::{ActiveModel, Column, Entity, Model};

pub struct UpdateTaskChanges {
    pub title: String,
    pub description: Option<String>,
    pub scheduled_date: Option<NaiveDate>,
    pub status: Option<String>,
    pub color: Option<String>,
}

pub async fn list_tasks(
    db: &DatabaseConnection,
    user_id: Uuid,
    start_date: Option<NaiveDate>,
    end_date: Option<NaiveDate>,
) -> Result<Vec<Model>, DbErr> {
    let mut query = Entity::find()
        .filter(Column::UserId.eq(user_id))
        .filter(Column::IsArchived.eq(false));

    if let (Some(start_date), Some(end_date)) = (start_date, end_date) {
        query = query.filter(
            Condition::any().add(Column::ScheduledDate.is_null()).add(
                Condition::all()
                    .add(Column::ScheduledDate.gte(start_date))
                    .add(Column::ScheduledDate.lte(end_date)),
            ),
        );
    }

    query
        .order_by(Column::ScheduledDate, Order::Asc)
        .order_by(Column::CreatedAt, Order::Asc)
        .all(db)
        .await
}

pub async fn create_task(
    db: &DatabaseConnection,
    user_id: Uuid,
    title: String,
    description: Option<String>,
    scheduled_date: Option<NaiveDate>,
    color: String,
) -> Result<Model, DbErr> {
    let now = Utc::now();

    ActiveModel {
        id: Set(Uuid::new_v4()),
        user_id: Set(user_id),
        title: Set(title),
        description: Set(description),
        scheduled_date: Set(scheduled_date),
        status: Set("pending".to_owned()),
        priority: Set("medium".to_owned()),
        color: Set(color),
        is_archived: Set(false),
        created_at: Set(now),
        updated_at: Set(now),
    }
    .insert(db)
    .await
}

pub async fn update_task(
    db: &DatabaseConnection,
    task_id: Uuid,
    user_id: Uuid,
    changes: UpdateTaskChanges,
) -> Result<Option<Model>, DbErr> {
    let Some(task) = Entity::find_by_id(task_id)
        .filter(Column::UserId.eq(user_id))
        .filter(Column::IsArchived.eq(false))
        .one(db)
        .await?
    else {
        return Ok(None);
    };
    let mut active_model = task.into_active_model();

    active_model.title = Set(changes.title);
    active_model.description = Set(changes.description);
    active_model.scheduled_date = Set(changes.scheduled_date);
    if let Some(status) = changes.status {
        active_model.status = Set(status);
    }
    if let Some(color) = changes.color {
        active_model.color = Set(color);
    }
    active_model.updated_at = Set(Utc::now());

    active_model.update(db).await.map(Some)
}

pub async fn delete_task(
    db: &DatabaseConnection,
    task_id: Uuid,
    user_id: Uuid,
) -> Result<bool, DbErr> {
    let result = Entity::delete_many()
        .filter(Column::Id.eq(task_id))
        .filter(Column::UserId.eq(user_id))
        .filter(Column::IsArchived.eq(false))
        .exec(db)
        .await?;

    Ok(result.rows_affected > 0)
}
