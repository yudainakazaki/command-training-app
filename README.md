# CommandDojo

> Practice **Git** commands in an interactive, in-browser console — think
> *LeetCode for Git*. A **Linux command** module is planned next.
> _(“CommandDojo” is a working name and can be changed.)_

Pick a problem, solve it in a real-feeling terminal (virtual filesystem + git),
get instant graded feedback, and track your progress with streaks, solved
counts, bookmarks, and achievement badges.

## Status

🚧 **Phase 0 — Foundations & Planning.** This repository currently contains the
project plan and a monorepo skeleton. Application code is built phase-by-phase
per the roadmap below.

## What we're building

- **Three difficulty tiers:** Easy / Medium / Hard.
- **Unbounded problem catalog** via [content-as-code](docs/PROBLEM_SCHEMA.md).
- **Accounts & progress:** streak calendar, total/per-difficulty solved counts,
  bookmarks.
- **Three core pages:** Home/Dashboard, Problem screen (3-pane like LeetCode),
  Settings.
- **A real-feeling console:** virtual filesystem + git, running in the browser.
- **Gamification:** achievement badges and ranks.
- **i18n** (Japanese + English) and a **white-base UI** with **dark/light mode**.

## How the console works (the interesting bit)

The shell + filesystem + git are **simulated in the browser** (Web Worker) by a
shared TypeScript engine, with the **same engine** re-verifying submissions on
the server. This keeps the experience instant, the infrastructure cheap, and the
servers free of arbitrary code execution. See
[ADR-0002](docs/adr/0002-browser-based-git-engine.md) and
[`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md) §3.

## Tech stack (summary)

- **Frontend:** Vue 3 + TypeScript + Vite + PrimeVue + Tailwind, vue-i18n, Pinia.
- **Engine:** shared TS package (virtual FS + isomorphic-git + validators).
- **Backend:** NestJS (TS) + Prisma + PostgreSQL.
- **Infra:** Cloudflare Pages (web) + Fly.io/Railway (API) + Neon (Postgres),
  GitHub Actions CI/CD with `dev` → `production` environments.

Full rationale: [`docs/TECH_STACK.md`](docs/TECH_STACK.md).

## Documentation

| Doc | What's inside |
| --- | --- |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Phased plan (Phase 0 → launch → Linux module). |
| [`docs/TODO.md`](docs/TODO.md) | Detailed, checkbox-level task list per phase. |
| [`docs/SYSTEM_DESIGN.md`](docs/SYSTEM_DESIGN.md) | Architecture, engine, data model, APIs. |
| [`docs/TECH_STACK.md`](docs/TECH_STACK.md) | Technology choices and why. |
| [`docs/PROBLEM_SCHEMA.md`](docs/PROBLEM_SCHEMA.md) | How problems are authored (content-as-code). |
| [`docs/adr/`](docs/adr/) | Architecture Decision Records. |

## Repository layout

```
apps/
  web/        # Vue 3 frontend (Phase 1)
  api/        # NestJS backend (Phase 1)
packages/
  engine/     # shared console + git simulation + validators (Phase 3)
  shared/     # shared types / DTOs / Zod schemas
  config/     # eslint / prettier / tsconfig / tailwind preset
content/
  problems/   # content-as-code problems (git module; _template + example)
infra/        # Dockerfile, deploy configs, IaC
docs/         # roadmap, design, tech stack, problem schema, ADRs
.github/workflows/  # CI/CD
```

## Getting started (today)

Phase 0 is docs + scaffold, so there is nothing to run yet. Start with
[`docs/ROADMAP.md`](docs/ROADMAP.md) and [`docs/TODO.md`](docs/TODO.md).

Local dev tooling that **will** be used from Phase 1:

```bash
# start local Postgres
docker compose up -d
# (Phase 1) install workspace deps and run dev servers
pnpm install
pnpm dev
```
