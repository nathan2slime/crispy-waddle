use actix_web::web;

use super::handlers;

pub fn configure(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/tasks")
            .route("", web::get().to(handlers::list_tasks))
            .route("", web::post().to(handlers::create_task))
            .route("/{task_id}", web::patch().to(handlers::update_task))
            .route("/{task_id}", web::delete().to(handlers::delete_task)),
    );
}
