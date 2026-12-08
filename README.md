# Full-stack JSON Resume builder

Express 5 + TypeScript API, PostgreSQL persistence, Keycloak OIDC/JWT authentication, React/Vite UI, and shared JSON Resume contracts.

## Requirements

- Node.js 24+
- pnpm 10+
- Docker Compose

## Start local dependencies

```sh
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
docker compose up -d
```

In another terminal, apply migrations and launch both apps:

```sh
pnpm install
pnpm --filter @resume/api migrate
pnpm dev
```

Open <http://localhost:5173>. Keycloak admin is at <http://localhost:8080> (`admin` / `admin-local-only` for local development only). Create a user in the `resume-builder` realm, assign `resume-user`, and set a password. For administrators assign `resume-admin`. Set the user's password non-temporary for local sign-in.

## API routes

- `GET /health/live` — process liveness.
- `GET /health/ready` — PostgreSQL readiness.
- `GET /api/v1/public/resumes/:slug` — public-only resume document; unlisted/private are not exposed.
- `GET /api/v1/resumes` — current user's resumes; `resume-admin` can list all.
- `POST /api/v1/resumes` — create JSON Resume document.
- `GET /api/v1/resumes/:id` — retrieve owned record; admin can retrieve any record.
- `PATCH /api/v1/resumes/:id` — update with `version` for optimistic concurrency.
- `DELETE /api/v1/resumes/:id` — delete owned record; admin can delete any record.

All private routes require a Keycloak bearer access token with configured audience. API authorization uses JWT realm/client role names. Admin privileges are limited to the explicit `resume-admin` role. User ownership derives from verified JWT `sub`; users cannot set owner IDs in request data.

### Create payload

```json
{
  "title": "Engineering CV",
  "visibility": "private",
  "resume": {
    "basics": { "name": "Ada Lovelace", "label": "Engineer" },
    "work": []
  }
}
```

Updates require the `version` returned from the latest read. Stale versions return HTTP 409. Slugs are unique per owner; only public visibility can be looked up anonymously.

## Security and production

Local passwords/secrets are examples only. Configure TLS, proper secret management, production Keycloak hostname/HTTPS, explicit CORS origins, database backups, rate limiting, and your deployment's PostgreSQL CA settings before production. API errors avoid exposing database internals. Review and pin dependency updates with the generated lockfile in a real install environment.
