use actix_web::{App, http::StatusCode, test, web};
use service::http::{AppState, configure};

fn app_state() -> AppState {
    AppState::new(
        "mikanote".to_owned(),
        "test".to_owned(),
        env!("CARGO_PKG_VERSION").to_owned(),
    )
}

#[actix_web::test]
async fn health_returns_ok() {
    let app = test::init_service(
        App::new()
            .app_data(web::Data::new(app_state()))
            .configure(configure),
    )
    .await;

    let request = test::TestRequest::get().uri("/health").to_request();
    let response = test::call_service(&app, request).await;

    assert!(response.status().is_success());
}

#[actix_web::test]
async fn list_examples_returns_ok() {
    let app = test::init_service(
        App::new()
            .app_data(web::Data::new(app_state()))
            .configure(configure),
    )
    .await;

    let request = test::TestRequest::get()
        .uri("/api/v1/examples")
        .to_request();
    let response = test::call_service(&app, request).await;

    assert!(response.status().is_success());
}

#[actix_web::test]
async fn create_example_rejects_empty_name() {
    let app = test::init_service(
        App::new()
            .app_data(web::Data::new(app_state()))
            .configure(configure),
    )
    .await;

    let request = test::TestRequest::post()
        .uri("/api/v1/examples")
        .set_json(serde_json::json!({ "name": "   " }))
        .to_request();
    let response = test::call_service(&app, request).await;

    assert_eq!(response.status(), StatusCode::BAD_REQUEST);
}
