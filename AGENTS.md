# AGENTS.md

## Cursor Cloud specific instructions

CommandDojo is a pnpm + Turborepo monorepo (Node >= 20, pnpm pinned to `pnpm@9.0.0`
via `packageManager` / corepack). Standard commands live in the root
`package.json` and the per-app READMEs (`apps/api/README.md`, `apps/web/README.md`);
prefer those instead of duplicating them. Quick reference: `pnpm lint`,
`pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm dev`, and
`pnpm --filter @app/api test:e2e`.

Non-obvious caveats discovered during setup:

- **pnpm version**: Use corepack so the pinned `pnpm@9.0.0` is used (the VM's global
  pnpm may be newer). `corepack enable` is enough; the first `pnpm` run in the repo
  auto-provisions pnpm 9.
- **The API reads env from its own cwd, not the repo root.** `nest start --watch`
  runs inside `apps/api`, and NestJS `ConfigModule` loads `.env` relative to that
  cwd, so the repo-root `.env` is NOT picked up automatically. To run the API with
  a real DB connection, either export the vars first
  (`set -a && . ./.env && set +a` from the repo root before `pnpm --filter @app/api dev`)
  or place a `.env` inside `apps/api/`. The web app (Vite) defaults
  `VITE_API_BASE_URL` to `http://localhost:3000`, so it needs no env file.
- **The API boots fine without a database.** `PrismaService` logs a warning instead
  of crashing; `/api/health/live` stays `ok` and `/api/health/ready` returns
  `degraded`. With a reachable DB, readiness becomes `ok`. Lint/typecheck/test/e2e/build
  do NOT require a running database.
- **Postgres**: `docker-compose.yml` defines a Postgres service, but Docker is not
  available in this cloud VM. A native PostgreSQL 16 is used instead. Start it with
  `sudo pg_ctlcluster 16 main start`. The dev DB matches `.env.example` /
  `docker-compose.yml`: database `command_dojo`, role `dojo` / password `dojo`. The
  `dojo` role has `CREATEDB` (required by `prisma migrate dev` for its shadow DB).
- **Prisma migrations**: `pnpm --filter @app/api prisma:migrate` (a.k.a.
  `prisma migrate dev`) needs `DATABASE_URL` present in the `apps/api` cwd env and a
  role with `CREATEDB`. The schema is not required for the health/readiness probe.
- **Dev servers**: `apps/web` on http://localhost:5173, `apps/api` on
  http://localhost:3000/api . Run them with `pnpm dev` (Turbo, both) or per app via
  the `--filter` commands above. Leave them running for follow-up work.
