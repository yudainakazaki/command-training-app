# Tech Stack & Rationale

> Working product name: **CommandDojo** (Git module first, Linux module later).
> The name is a placeholder and can be changed without affecting the architecture.

This document records the chosen technologies and *why* they were chosen. The
guiding constraints from the product brief are:

- **Cost effective** — small user base at launch, must not burn money idle.
- **Scalable** — must grow to many users and an unbounded number of problems.
- **Clean & simple** — avoid reinventing wheels, keep the surface area small.
- **i18n first** — Japanese + English at launch, more later.
- **Two deployed environments** — `dev` → `production` (plus local).

---

## 1. Frontend

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | **Vue 3** (Composition API, `<script setup>`) | Required by brief. Modern, reactive, great TS support. |
| Language | **TypeScript** | Shared types with backend + the git engine; safer refactors. |
| Build tool | **Vite** | De-facto standard for Vue, instant HMR, tiny config. |
| Component library | **PrimeVue** | Required by brief. Rich, accessible components (DataTable, Dialog, Menu, Calendar). Avoids reinventing UI. |
| Styling | **Tailwind CSS** | Required by brief. Utility-first, pairs with PrimeVue via the `tailwindcss-primeui` plugin. Drives the white-base + dark/light theme. |
| State | **Pinia** | Official Vue store, simple, TS-friendly. |
| Routing | **Vue Router** | Official router. |
| i18n | **vue-i18n** | Standard, supports lazy-loaded locale messages (`ja`, `en`). |
| Data fetching | **TanStack Query (Vue Query)** | Caching, retries, background refetch for problem lists / progress. |
| Terminal UI | **xterm.js** | Battle-tested terminal renderer for the in-browser console. |
| Forms/validation | **Zod** (+ vee-validate) | Schema validation shared with backend DTOs. |
| Testing | **Vitest** + **Vue Testing Library**, **Playwright** (e2e) | Fast unit tests, realistic e2e. |

### Theme & dark/light mode
- Base color **white**; use PrimeVue's unstyled/Aura theme tokens + Tailwind
  `dark:` variant. Theme preference persisted per-user (DB) and per-device
  (localStorage fallback), respecting `prefers-color-scheme`.

---

## 2. The Console / Git Engine (the hard part)

The console must behave "like a local console with a real file system and
memory". Two viable strategies were considered:

### Option A — Server-side sandboxed execution (real `git` in containers)
- Pros: 100% real git behavior.
- Cons: Every keystroke/submission needs server compute; per-session
  containers are **expensive** and hard to scale cheaply; security surface
  (arbitrary command execution) is large.

### Option B — Browser-based simulation (CHOSEN for MVP)
- Run an **in-memory virtual filesystem** + a **git implementation** entirely
  in the user's browser, inside a **Web Worker** (keeps UI thread free).
- Libraries: **isomorphic-git** (pure-JS git) + **@isomorphic-git/lightning-fs**
  / **memfs** (virtual FS). A small **shell command interpreter** handles
  non-git commands (`ls`, `cd`, `cat`, `echo`, `mkdir`, `touch`, `rm`, `pwd`,
  `mv`, `cp`).
- Pros: **Zero server compute** for execution → extremely cost effective and
  trivially scalable (work happens on the client). No RCE risk on our servers.
- Cons: We must curate the supported command surface; some exotic git plumbing
  may need stubs.

### Decision
**Build a shared TypeScript package `@app/engine`** implementing the virtual
shell + git simulation + a **validation framework**. It runs:
- **Client-side** in a Web Worker for the interactive console + instant feedback.
- **Server-side** (same code on Node) to *re-verify* a submission's command
  history and prevent client tampering before awarding progress/badges.

Writing the engine once in TS and running it in both places is the key
architectural lever and a primary reason the **backend is also TypeScript**.

See `docs/SYSTEM_DESIGN.md` for the engine internals and
`docs/PROBLEM_SCHEMA.md` for how a problem defines setup + validators.

---

## 3. Backend

| Concern | Choice | Why |
| --- | --- | --- |
| Runtime/Language | **Node.js + TypeScript** | Lets us reuse `@app/engine` on the server for verification; one language across the stack. |
| Framework | **NestJS** | Opinionated, modular, DI, first-class TS, easy to grow into microservices later without rewrites. |
| API style | **REST** (OpenAPI documented) | Simple, cacheable; GraphQL can be added later if the client needs it. |
| ORM | **Prisma** | Type-safe DB access, painless migrations, great DX. |
| Validation | **Zod** / class-validator | Shared schemas with frontend. |
| Auth | **JWT** (short-lived access + rotating refresh), **argon2** password hashing | Stateless, cheap, scalable. OAuth (Google/GitHub) added later. |
| Background jobs | **BullMQ** (Redis) — *Phase 6+* | Badge computation, leaderboard rollups, content sync. |

---

## 4. Data & Content

| Concern | Choice | Why |
| --- | --- | --- |
| Primary DB | **PostgreSQL** (managed) | Relational data (users, progress, submissions, badges) with strong consistency. |
| Dev/early DB host | **Neon** (serverless Postgres, scale-to-zero) | Generous free tier, branchable DBs per environment → cheap. |
| Cache / queues | **Redis** (managed, *Phase 6+*) | Sessions/leaderboards/jobs once traffic warrants it. |
| Problem content | **Content-as-code**: versioned `JSON/YAML` files in `content/problems/`, synced into Postgres for querying | Unlimited, reviewable, diffable problems; "scalable to indefinite problems". |
| Object storage / CDN | **Cloudflare R2** + CDN | No egress fees (cost effective) for assets/large fixtures. |

### Why content-as-code?
- Adding a problem = open a PR with a folder → reviewable, testable in CI.
- Metadata (title, difficulty, tags, i18n) is indexed into Postgres for fast
  filtering/pagination/search; heavy fixtures live as files/R2.

---

## 5. Infrastructure & Hosting

Chosen for **low fixed cost** with a clear scale-up path.

| Layer | Launch choice (cheap) | Scale-up path |
| --- | --- | --- |
| Frontend (static SPA) | **Cloudflare Pages** (free, global CDN) | Same; add edge caching rules. |
| Backend API (container) | **Fly.io** or **Railway** (scale-to-zero / small instances) | AWS ECS Fargate / GKE behind a load balancer. |
| Database | **Neon** | Neon autoscaling → AWS RDS/Aurora if needed. |
| Object storage | **Cloudflare R2** | Same. |
| DNS/CDN/WAF | **Cloudflare** | Same. |
| Secrets | Platform secret stores + GitHub Actions secrets | AWS Secrets Manager / Vault. |

> **Containerization:** API ships as a Docker image so it is portable across
> Fly/Railway/Fargate without code changes.

---

## 6. Monorepo & Tooling

| Concern | Choice | Why |
| --- | --- | --- |
| Repo layout | **Monorepo** (pnpm workspaces + **Turborepo**) | Share `engine`, types, configs between web & api; cached task graph. |
| Package manager | **pnpm** | Fast, disk-efficient, strict. |
| Lint/format | **ESLint** + **Prettier** | Consistency. |
| Commit hygiene | **Conventional Commits** + commitlint + Husky | Clean history, enables automated changelogs. |
| Testing | Vitest, Playwright, Nest e2e | Confidence across layers. |
| Errors/metrics | **Sentry** (FE+BE), structured logs | Cheap observability; Grafana/Prometheus later. |
| CI/CD | **GitHub Actions** | Native to the repo, free minutes, two-env deploy. |

---

## 7. Environments & CI/CD

Three tiers as required (local excluded from "deployed"):

1. **Local dev** — Docker Compose (Postgres + Redis) + Vite/Nest dev servers.
2. **dev** — auto-deploy on merge to `main`; throwaway data; for QA.
3. **production** — deploy on tagged release / manual approval.

CI pipeline: install → lint → typecheck → unit tests → build → (PR previews) →
deploy `dev` → promote to `production`. **Problem content is validated in CI**
(schema + the engine runs each problem's reference solution to prove it passes).

---

## 8. Summary diagram

```
            ┌────────────────────────── Browser ──────────────────────────┐
            │  Vue 3 + PrimeVue + Tailwind (SPA, i18n, dark/light)         │
            │  ┌───────────────┐   ┌──────────────────────────────────┐   │
            │  │  xterm.js UI  │◄─►│ Web Worker: @app/engine          │   │
            │  └───────────────┘   │  vFS + isomorphic-git + shell    │   │
            │                      │  + validators (instant feedback) │   │
            │                      └──────────────────────────────────┘   │
            └───────────────┬──────────────────────────────────────────────┘
                            │ HTTPS (REST/JSON, JWT)
                ┌───────────▼────────────┐        content-as-code
                │  NestJS API (Docker)   │   ┌───────────────────────┐
                │  auth · problems ·     │◄──┤ content/problems/*.yml │ (CI sync)
                │  submissions · progress│   └───────────────────────┘
                │  · badges  + @app/engine (re-verify)                │
                └───────┬─────────┬──────┘
                        │         │
                 ┌──────▼──┐  ┌───▼─────┐
                 │Postgres │  │ Redis*  │  (*Phase 6+)
                 │ (Neon)  │  │ jobs/   │
                 └─────────┘  │ cache   │
                              └─────────┘
```
