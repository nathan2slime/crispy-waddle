# Mikanote

Mikanote is an anime-inspired notes, tasks, and calendar planning application focused on authenticated personal organization. The project combines a Next.js web app with a Rust API and PostgreSQL persistence in a monorepo.

Portuguese documentation is available in [`README.pt-BR.md`](./README.pt-BR.md).

## Screenshots

![Mikanote calendar dashboard with an MMD character background](./.github/assets/mikanote-dashboard-mmd-background.png)

![Mikanote settings panel with girl, language, music, and animation preferences](./.github/assets/mikanote-settings-mmd-preferences.png)

![Mikanote task editing modal over the anime dashboard](./.github/assets/mikanote-task-edit-modal.png)

![Mikanote calendar dashboard with an alternate MMD character](./.github/assets/mikanote-dashboard-mmd-alternate.png)

![Mikanote calendar dashboard with another MMD character variant](./.github/assets/mikanote-dashboard-mmd-variant.png)

## Project Scope

The product requirements are maintained in [`docs/THE_PROJECT.md`](./docs/THE_PROJECT.md). The planned scope includes authentication, user profiles, calendar navigation, dated and undated tasks, task editing, statuses, priorities, reminders, recurrence, attachments, sharing, assignment, history, preferences, themes, and future external calendar integrations.

## Product Features

- Authenticated calendar dashboard with week navigation, dated tasks, undated someday tasks, inline creation, editing, duplication, deletion, and completion toggles.
- Anime-inspired UI with soft task colors, rounded panels, settings bottom sheet, profile controls, and responsive desktop/mobile layouts.
- MMD character stage rendered with Three.js, supporting PMX/PMD girl models as a non-interactive dashboard layer.
- Girl selection from discovered MMD model packs under `apps/web/public/mmd/girls`, including multiple variants from the same pack as separate options.
- Animation and music preferences for the MMD stage, persisted locally with the selected girl.
- Layout switcher that toggles between the full-page MMD background and a split dashboard layout with the girl positioned on the right.
- Demo seed mode for local documentation and screenshots, enabled with `DEMO_SEED_ENABLED=true`.

## Tech Stack

- Monorepo orchestration: Turborepo
- Package manager and JS runtime: Bun
- Frontend: Next.js, React, TypeScript, Tailwind CSS, Redux Toolkit, RTK Query, Axios, React Hook Form, Zod
- Backend: Rust, Actix Web, SeaORM, PostgreSQL, JWT authentication, Utoipa OpenAPI docs
- Database migrations: SeaORM migration crate
- Tooling: Biome, Lefthook, Commitlint, Cargo

## Repository Layout

```txt
apps/
  web/          Next.js frontend
  service/      Rust HTTP API
  migration/    Rust database migrations
docs/           Product requirements and project notes
infra/          Dockerfiles and deployment-related files
packages/       Shared workspace configuration packages
```

## Requirements

- Bun 1.3.14 or newer compatible version
- Node.js 18 or newer
- Rust toolchain with edition 2024 support
- PostgreSQL 17 or compatible version
- Docker and Docker Compose, optional for local infrastructure

## Environment

Create a local environment file from the example:

```sh
cp .env.example .env
```

Main variables:

```env
API_BIND=0.0.0.0:8080
API_PORT=8080
APP_NAME=mikanote
APP_ENV=development
DATABASE_URL=postgres://mikanote:mikanote@localhost:5432/mikanote
AUTH_JWT_SECRET=replace-this-development-secret-with-at-least-32-characters
AUTH_TOKEN_TTL_SECONDS=604800
AUTH_COOKIE_SECURE=false
KAIRO_API_ORIGIN=http://localhost:8080
RUST_LOG=info,actix_web=info
```

Use a strong `AUTH_JWT_SECRET` in every non-local environment.

## Local Development

Install dependencies:

```sh
bun install
```

Start PostgreSQL with Docker:

```sh
docker compose up -d postgres
```

Apply migrations without starting the apps, if needed. The root `bun run dev` script also runs this step before starting services.

```sh
bun run migrate
```

Start the web app and API in development mode:

```sh
bun run dev
```

Default local URLs:

- Web app: `http://localhost:3000`
- API: `http://localhost:8080`
- API health check: `http://localhost:8080/health`
- Swagger UI: `http://localhost:8080/docs/`
- OpenAPI JSON: `http://localhost:8080/service-docs/openapi.json`

## Docker

Build and run the full stack:

```sh
docker compose up --build
```

The Docker Compose setup starts PostgreSQL, the Rust API, and the Next.js web app. Production-oriented API variables are loaded from `.env.production`, while the web container points `KAIRO_API_ORIGIN` to the internal API service. The API container runs migrations before starting the server.

## Scripts

Root scripts:

```sh
bun run dev          # run migrations and start apps in parallel
bun run build        # build all workspaces
bun run check        # run Biome checks
bun run check-types  # run TypeScript and Rust type checks through Turbo
bun run migrate      # run database migrations
bun run test         # run workspace tests
```

Backend-focused commands:

```sh
cargo fmt
cargo clippy --workspace --all-targets
cargo test --workspace
cargo run -p service
cargo run -p migration --bin migrations -- up
```

## API Overview

The API exposes operational, authentication, and task planning endpoints under `/api/v1`, plus documentation endpoints generated from OpenAPI metadata.

Key areas:

- `GET /health` returns API status and version information.
- `/api/v1/auth/*` handles registration, login, logout, and current user session data.
- `/api/v1/tasks/*` handles authenticated task planning operations.
- `/docs/` serves Swagger UI.

## Frontend Overview

The web app is organized by feature under `apps/web/features`. The home route renders the calendar dashboard, while authentication pages live under `apps/web/app/auth`. API requests are routed through shared API client utilities and Next.js API proxy routes.

MMD assets are served from `apps/web/public/mmd`. The `/api/mmd-assets` route discovers girls, animations, and music so the settings panel can expose available character models, motion files, and audio tracks without hardcoding each option in the UI.

Frontend conventions:

- Use absolute imports with the `@/` alias.
- Use named exports except for Next.js route, page, and layout defaults.
- Use Tailwind utilities and BeUI patterns for UI work.
- Use Redux Toolkit/RTK Query and Axios for API access.
- Use React Hook Form with Zod for forms.

## Quality Checks

Run the checks that match your change before opening a review:

```sh
bun run check
bun run check-types
bun run build
```

For Rust changes, also run:

```sh
cargo fmt
cargo clippy --workspace --all-targets
cargo test --workspace
```

## Contributing Notes

- Review [`docs/THE_PROJECT.md`](./docs/THE_PROJECT.md) before changing product behavior.
- Keep the Rust API modular by domain and avoid placing feature logic in `main.rs`.
- Keep frontend code modular by feature and responsibility.
- Preserve validation, authorization, error handling, API documentation, responsiveness, and accessibility.
- Do not commit secrets or generated output such as `.next`, `.turbo`, `target`, `node_modules`, `dist`, or `build`.
