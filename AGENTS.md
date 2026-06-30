# AGENTS.md

Instructions for agents working in this repository.

## Overview

- Mikanote project: an anime-inspired notes, calendar, and task management application with authentication, subtasks, recurrence, attachments, sharing, and user preferences.
- Monorepo with the Next/React frontend in `apps/web` and Rust API in `apps/service`.
- Use `bun` for JS/TS tasks and `cargo` for Rust tasks.
- Prefer small, modular changes that are easy to review.
- Review the product requirements in `docs/THE_PROJECT.md` before implementing features.

## Product requirements

- `docs/THE_PROJECT.md` is the reference source for Mikanote functional and non-functional requirements.
- When implementing a feature, identify which FR/NFR items are being addressed and preserve compatibility with the rest of the product scope.
- Do not remove validation, authorization, error handling, API documentation, or responsiveness without explicit request.
- New product decisions must be reflected in `docs/THE_PROJECT.md` when they change the project scope.

## Rust API

- Keep the API highly modular. Avoid large files with too many responsibilities.
- `main.rs` should focus on bootstrapping: loading configuration, starting the logger, wiring dependencies, and running the server.
- Organize code by domain/feature whenever possible. Recommended example:
  - `routes.rs` or `http/routes.rs` for route registration;
  - `handlers.rs` for HTTP controllers/handlers;
  - `service.rs` for business rules;
  - `repository.rs` for data access;
  - `dto.rs`/`models.rs` for transport payloads and types;
  - `error.rs` for errors and HTTP mapping;
  - `mod.rs` to expose only what is necessary.
- Share state through explicit, small types; avoid global dependencies.
- Document public modules and public functions with Rustdoc comments (`///`) when the intent is not obvious.
- Before finishing Rust changes, run when applicable:
  - `cargo fmt`
  - `cargo clippy --workspace --all-targets`
  - `cargo test --workspace`

## Frontend TypeScript/React

- Keep frontend code modularized by feature and responsibility, but do not create custom visual component packages.
- Use BeUI as the UI source/pattern and Tailwind utilities for styling.
- Do not use CSS Modules in the frontend.
- Use absolute imports with the `@/` alias for frontend code.
- Use arrow functions for components, hooks, handlers, and helpers.
- Use `type` instead of `interface` for typings.
- Prefer named exports, except for Next.js route/page/layout defaults.
- Use React Hook Form with Zod through `@hookform/resolvers` for form validation.
- Use Redux Toolkit/RTK Query for frontend requests.
- Use Axios as the shared base API client connected to RTK Query.
- Document relevant exports with simple TSDoc/JSDoc (`/** ... */`). Use `@property` for type fields and `@param`/`@returns` for functions when useful.
- Do not use tags unsupported by TypeScript, such as `@async`.
- Avoid JSDoc type syntax like `@param {string} value`; TypeScript already provides the type.
- Expected type documentation pattern:

```ts
/**
 * Props for the card displayed in a list.
 *
 * @property title - Main title displayed in the card.
 * @property coverUrl - Optional cover URL used as the visual highlight.
 */
type AnimeCardProps = {
  title: string;
  coverUrl?: string;
};
```

## UI

- Use BeUI as the preferred visual library/base: https://beui.dev/llms.txt
- BeUI is registry-based; consult its registry before adding visual primitives.
- Use Tailwind utility classes for frontend styling.
- Do not create or reintroduce a shared custom `packages/ui` package.
- Avoid reinventing common components such as Button, Card, Input, Modal, Tabs, Tooltip, etc.; use BeUI patterns/primitives when needed.
- Preserve accessibility, focus states, responsiveness, and visual consistency.

## Quality and commands

- JS/TS:
  - `bun run check`
  - `bun run check-types`
  - `bun run build`
- Rust:
  - `cargo fmt`
  - `cargo clippy --workspace --all-targets`
  - `cargo test --workspace`
- Run only the commands required for the change and report if any relevant command was not executed.

## General style

- Follow the Biome configuration (`biome.json`): 2 spaces, double quotes, and semicolons.
- Do not edit generated files such as `.next`, `.turbo`, `target`, `node_modules`, `dist`, or `build`.
- Do not commit secrets. Use `.env.example` to document required environment variables.
