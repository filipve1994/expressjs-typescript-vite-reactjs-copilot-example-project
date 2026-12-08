# Resume CV Builder

Full-stack JSON Resume builder using Express 5, TypeScript, PostgreSQL, Keycloak, React, and Vite.

## Packages

- `apps/api` — Express REST API
- `apps/web` — React/Vite frontend
- `packages/shared` — shared TypeScript contracts

## Development

```sh
corepack enable
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
pnpm dev
```

PostgreSQL and Keycloak can be started with:

```sh
docker compose up --build
```
