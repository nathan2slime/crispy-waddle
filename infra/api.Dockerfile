FROM rust:1.88 AS builder
WORKDIR /app

COPY Cargo.toml Cargo.lock ./
COPY apps/service/Cargo.toml ./apps/service/Cargo.toml
COPY apps/migration/Cargo.toml ./apps/migration/Cargo.toml
COPY apps/service/src ./apps/service/src
COPY apps/migration/src ./apps/migration/src

RUN cargo build --release --bin service --bin migrations

FROM debian:bookworm-slim AS runner
WORKDIR /app

COPY infra/startup.sh ./startup.sh
COPY --from=builder /app/target/release/service ./service
COPY --from=builder /app/target/release/migrations ./migrations

RUN chmod +x ./startup.sh

ENV API_BIND=0.0.0.0:8080
EXPOSE 8080
CMD ["./startup.sh"]
