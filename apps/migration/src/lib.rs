pub use sea_orm_migration::prelude::*;

mod m20260627_000001_initial;
mod m20260627_000002_create_users;
mod m20260629_000003_create_tasks;
mod m20260629_000004_add_task_color;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20260627_000001_initial::Migration),
            Box::new(m20260627_000002_create_users::Migration),
            Box::new(m20260629_000003_create_tasks::Migration),
            Box::new(m20260629_000004_add_task_color::Migration),
        ]
    }
}
