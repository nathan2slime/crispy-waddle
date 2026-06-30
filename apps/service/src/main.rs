use actix_web::{App, HttpResponse, HttpServer, web};
use service::{
    auth::AuthConfig,
    config::env::AppConfig,
    database,
    http::{ApiDoc, AppState, configure},
};
use utoipa::OpenApi;
use utoipa_swagger_ui::SwaggerUi;

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    env_logger::init();

    let config = AppConfig::from_env().map_err(|error| {
        std::io::Error::new(std::io::ErrorKind::InvalidInput, error.to_string())
    })?;

    log::info!("starting {}", config.app_name);
    log::info!(
        "service config loaded (bind={}, app_name={}, app_env={})",
        config.api_bind,
        config.app_name,
        config.app_env
    );

    let db = database::connect(&config.database_url)
        .await
        .map_err(|error| {
            std::io::Error::new(std::io::ErrorKind::ConnectionRefused, error.to_string())
        })?;

    let http_state = AppState::new(
        config.app_name.clone(),
        config.app_env.clone(),
        env!("CARGO_PKG_VERSION").to_owned(),
    );
    let auth_config = AuthConfig::new(
        config.auth_jwt_secret.clone(),
        config.auth_token_ttl_seconds,
        config.auth_cookie_secure,
    );

    let openapi = ApiDoc::openapi()
        .to_pretty_json()
        .expect("failed to serialize OpenAPI document");
    log::info!("openapi docs ready at /service-docs/openapi.json and /docs/");

    HttpServer::new(move || {
        App::new()
            .app_data(web::Data::new(http_state.clone()))
            .app_data(web::Data::new(auth_config.clone()))
            .app_data(web::Data::new(db.clone()))
            .app_data(web::Data::new(openapi.clone()))
            .configure(configure)
            .service(
                SwaggerUi::new("/docs/{_:.*}").url("/service-docs/openapi.json", ApiDoc::openapi()),
            )
            .route(
                "/service-docs/openapi.json",
                web::get().to(|openapi: web::Data<String>| async move {
                    HttpResponse::Ok()
                        .content_type("application/json")
                        .body(openapi.get_ref().clone())
                }),
            )
    })
    .bind(config.api_bind.clone())?
    .run()
    .await
}
