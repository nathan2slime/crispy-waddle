# Mikanote

Mikanote é uma aplicação de notas, tarefas e calendário com inspiração anime, focada em organização pessoal autenticada. O projeto combina uma aplicação web em Next.js com uma API em Rust e persistência em PostgreSQL dentro de um monorepo.

A documentação em inglês está disponível em [`README.md`](./README.md).

## Screenshots

![Dashboard de calendário do Mikanote com personagem MMD no fundo](./.github/assets/mikanote-dashboard-mmd-background.png)

![Painel de configurações do Mikanote com preferências de garota, idioma, música e animação](./.github/assets/mikanote-settings-mmd-preferences.png)

![Modal de edição de tarefa sobre o dashboard anime](./.github/assets/mikanote-task-edit-modal.png)

![Dashboard de calendário do Mikanote com outro personagem MMD](./.github/assets/mikanote-dashboard-mmd-alternate.png)

![Dashboard de calendário do Mikanote com outra variante de personagem MMD](./.github/assets/mikanote-dashboard-mmd-variant.png)

## Escopo do projeto

Os requisitos do produto são mantidos em [`docs/THE_PROJECT.md`](./docs/THE_PROJECT.md). O escopo planejado inclui autenticação, perfil de usuário, navegação no calendário, tarefas com e sem data, edição de tarefas, status, prioridades, lembretes, recorrência, anexos, compartilhamento, atribuição, histórico, preferências, temas e futuras integrações com calendários externos.

## Funcionalidades do produto

- Dashboard de calendário autenticado com navegação semanal, tarefas com data, tarefas someday sem data, criação inline, edição, duplicação, exclusão e alternância de conclusão.
- Interface inspirada em anime com cores suaves para tarefas, painéis arredondados, painel de configurações inferior, controles de perfil e layouts responsivos para desktop/mobile.
- Palco de personagens MMD renderizado com Three.js, com suporte a modelos PMX/PMD de garotas como camada não interativa do dashboard.
- Seleção de garotas a partir de pacotes MMD descobertos em `apps/web/public/mmd/girls`, incluindo múltiplas variantes do mesmo pacote como opções separadas.
- Preferências de animação e música para o palco MMD, persistidas localmente junto com a garota selecionada.
- Botão de layout que alterna entre o MMD como fundo da página inteira e um layout dividido com a garota posicionada à direita.
- Modo de seed demo para documentação local e screenshots, habilitado com `DEMO_SEED_ENABLED=true`.

## Stack técnica

- Orquestração do monorepo: Turborepo
- Gerenciador de pacotes e runtime JS: Bun
- Frontend: Next.js, React, TypeScript, Tailwind CSS, Redux Toolkit, RTK Query, Axios, React Hook Form, Zod
- Backend: Rust, Actix Web, SeaORM, PostgreSQL, autenticação com JWT, documentação OpenAPI com Utoipa
- Migrações de banco: crate de migrações SeaORM
- Ferramentas: Biome, Lefthook, Commitlint, Cargo

## Estrutura do repositório

```txt
apps/
  web/          Frontend Next.js
  service/      API HTTP em Rust
  migration/    Migrações de banco em Rust
docs/           Requisitos do produto e notas do projeto
infra/          Dockerfiles e arquivos relacionados a deploy
packages/       Pacotes de configuração compartilhada do workspace
```

## Requisitos

- Bun 1.3.14 ou versão compatível mais recente
- Node.js 18 ou superior
- Toolchain Rust com suporte a edition 2024
- PostgreSQL 17 ou versão compatível
- Docker e Docker Compose, opcionais para infraestrutura local

## Ambiente

Crie um arquivo de ambiente local a partir do exemplo:

```sh
cp .env.example .env
```

Variáveis principais:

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

Use um `AUTH_JWT_SECRET` forte em qualquer ambiente que não seja local.

## Desenvolvimento Local

Instale as dependências:

```sh
bun install
```

Inicie o PostgreSQL com Docker:

```sh
docker compose up -d postgres
```

Aplique as migrações sem iniciar os apps, se necessário. O script raiz `bun run dev` também executa esta etapa antes de iniciar os serviços.

```sh
bun run migrate
```

Inicie a aplicação web e a API em modo de desenvolvimento:

```sh
bun run dev
```

URLs locais padrão:

- Aplicação web: `http://localhost:3000`
- API: `http://localhost:8080`
- Health check da API: `http://localhost:8080/health`
- Swagger UI: `http://localhost:8080/docs/`
- OpenAPI JSON: `http://localhost:8080/service-docs/openapi.json`

## Docker

Construa e execute a stack completa:

```sh
docker compose up --build
```

A configuração do Docker Compose inicia PostgreSQL, API Rust e aplicação web Next.js. As variáveis da API orientadas a produção são carregadas de `.env.production`, enquanto o container web aponta `KAIRO_API_ORIGIN` para o serviço interno da API. O container da API executa as migrações antes de iniciar o servidor.

## Scripts

Scripts da raiz:

```sh
bun run dev          # executa migrações e inicia os apps em paralelo
bun run build        # compila todos os workspaces
bun run check        # executa verificações do Biome
bun run check-types  # executa checagens de tipos via Turbo
bun run migrate      # executa migrações do banco
bun run test         # executa testes dos workspaces
```

Comandos focados no backend:

```sh
cargo fmt
cargo clippy --workspace --all-targets
cargo test --workspace
cargo run -p service
cargo run -p migration --bin migrations -- up
```

## Visão geral da API

A API expõe endpoints operacionais, de autenticação e de planejamento de tarefas em `/api/v1`, além de endpoints de documentação gerados a partir dos metadados OpenAPI.

Áreas principais:

- `GET /health` retorna status e versão da API.
- `/api/v1/auth/*` lida com cadastro, login, logout e dados da sessão do usuário atual.
- `/api/v1/tasks/*` lida com operações autenticadas de planejamento de tarefas.
- `/docs/` disponibiliza o Swagger UI.

## Visão geral do frontend

A aplicação web é organizada por feature em `apps/web/features`. A rota inicial renderiza o dashboard de calendário, enquanto as páginas de autenticação ficam em `apps/web/app/auth`. As requisições de API usam utilitários compartilhados de cliente HTTP e rotas de proxy da API do Next.js.

Os assets MMD são servidos de `apps/web/public/mmd`. A rota `/api/mmd-assets` descobre garotas, animações e músicas para que o painel de configurações exponha modelos de personagem, arquivos de movimento e faixas de áudio disponíveis sem hardcodar cada opção na UI.

Convenções do frontend:

- Use imports absolutos com o alias `@/`.
- Use exports nomeados, exceto em rotas, páginas e layouts do Next.js.
- Use utilitários do Tailwind e padrões BeUI para UI.
- Use Redux Toolkit/RTK Query e Axios para acesso à API.
- Use React Hook Form com Zod para formulários.

## Verificações de qualidade

Execute as verificações relacionadas à sua alteração antes de abrir revisão:

```sh
bun run check
bun run check-types
bun run build
```

Para alterações em Rust, execute também:

```sh
cargo fmt
cargo clippy --workspace --all-targets
cargo test --workspace
```

## Notas de contribuição

- Revise [`docs/THE_PROJECT.md`](./docs/THE_PROJECT.md) antes de alterar comportamento de produto.
- Mantenha a API Rust modular por domínio e evite colocar lógica de feature em `main.rs`.
- Mantenha o frontend modular por feature e responsabilidade.
- Preserve validação, autorização, tratamento de erros, documentação da API, responsividade e acessibilidade.
- Não commite segredos nem saídas geradas como `.next`, `.turbo`, `target`, `node_modules`, `dist` ou `build`.
