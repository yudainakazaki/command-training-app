# apps/api

The **backend** API: NestJS + TypeScript + Prisma + PostgreSQL.

Phase 1 provides config validation (Zod), a Prisma connection, security
middleware (helmet, CORS), a global `ValidationPipe`, and health probes:

- `GET /api/health` / `GET /api/health/live` — liveness (no DB).
- `GET /api/health/ready` — readiness (reports `degraded` if the DB is down).

Future modules (`auth`, `users`, `problems`, `submissions`, `progress`,
`badges`, `content-sync`) land in later phases and will import `packages/engine`
to re-verify submissions. See `docs/SYSTEM_DESIGN.md` §5–§7.

## Scripts

```bash
pnpm --filter @app/api dev             # nest start --watch
pnpm --filter @app/api build           # nest build -> dist/main.js
pnpm --filter @app/api test            # jest (unit)
pnpm --filter @app/api test:e2e        # jest (e2e)
pnpm --filter @app/api prisma:generate # regenerate Prisma client
pnpm --filter @app/api prisma:migrate  # create/apply a dev migration (needs DB)
```

Requires `DATABASE_URL` (see `.env.example`); start local Postgres with
`docker compose up -d` from the repo root.
