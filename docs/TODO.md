# TODO — Detailed Task Checklist

Derived from `docs/ROADMAP.md`. Check items off as they land. Keep PRs small and
phase-scoped. `[~]` = nice-to-have / can slip to a later phase.

---

## Phase 0 — Foundations & Planning  (this PR)

- [x] Decide product direction & constraints (Git first, Linux later)
- [x] `docs/TECH_STACK.md` — stack + rationale
- [x] `docs/SYSTEM_DESIGN.md` — architecture, data model, APIs, engine
- [x] `docs/PROBLEM_SCHEMA.md` — content-as-code problem format
- [x] `docs/ROADMAP.md` — phased plan
- [x] `docs/TODO.md` — this checklist
- [x] `docs/adr/*` — key architecture decision records
- [x] Monorepo skeleton (dirs + placeholders), `.gitignore`, `.editorconfig`
- [x] CI workflow placeholder (`.github/workflows/ci.yml`)
- [x] Top-level `README.md`
- [ ] Review & merge to `main`

---

## Phase 1 — Monorepo & Walking Skeleton

**Repo/tooling**
- [ ] `pnpm-workspace.yaml`, root `package.json`, Turborepo `turbo.json`
- [ ] Shared `packages/config` (eslint, prettier, tsconfig base, tailwind preset)
- [ ] `packages/shared` (DTOs/types, Zod schemas)
- [ ] Husky + commitlint (Conventional Commits), lint-staged

**Frontend (`apps/web`)**
- [ ] Vite + Vue 3 + TS app bootstrap
- [ ] Tailwind configured; PrimeVue + `tailwindcss-primeui` integrated
- [ ] White-base theme; **dark/light/system toggle** (persisted to localStorage)
- [ ] `vue-i18n` with `en`/`ja` message skeletons + language switcher
- [ ] App shell (header/nav/footer), Vue Router with public/auth route groups
- [ ] Vue Query + API client (typed) + env config
- [ ] Vitest + Vue Testing Library set up; first component test

**Backend (`apps/api`)**
- [ ] NestJS bootstrap + config module + validation pipe
- [ ] Prisma init; Postgres connection; first migration
- [ ] `/health` (liveness/readiness)
- [ ] CORS, helmet, logging, request IDs
- [ ] Nest e2e test set up

**Local/CI**
- [ ] `docker-compose.yml` (Postgres) for local dev
- [ ] CI: install → lint → typecheck → test → build (Turbo cached)
- [ ] `dev` environment deploy (SPA → CF Pages, API → Fly/Railway)

---

## Phase 2 — Auth & Accounts

**Backend**
- [ ] Prisma `users` model + migration
- [ ] `auth` module: register, login, argon2 hashing
- [ ] JWT access token + rotating refresh token; refresh endpoint; logout
- [ ] Auth guards, current-user decorator, rate limiting on auth routes
- [ ] `users` module: get/update profile, update preferences (locale, theme)
- [ ] `[~]` password reset (email) — can slip

**Frontend**
- [ ] Auth store (Pinia) + token handling + refresh interceptor
- [ ] Register / Login pages (PrimeVue forms + Zod validation)
- [ ] Route guards (redirect unauthenticated)
- [ ] **Settings page**: profile edit, preferences (locale/theme) wired to API
- [ ] Persist + hydrate preferences from server on login

---

## Phase 3 — Engine Core (`packages/engine`)

- [ ] Virtual filesystem (memfs/lightning-fs) abstraction + cwd handling
- [ ] Command-line parser (args, quotes, redirection basics)
- [ ] Shell built-ins: `ls`, `cd`, `pwd`, `cat`, `echo`, `touch`, `mkdir`,
      `rm`, `mv`, `cp`, `clear`, `help`
- [ ] Git via isomorphic-git: `init`, `status`, `add`, `commit`, `log`,
      `branch`, `checkout`/`switch`, `diff`, `restore`, `reset`, `rm`, `mv`,
      `tag`, `merge`
- [ ] Simulated remotes: `remote`, `clone`, `fetch`, `push`, `pull`
- [ ] `[~]` `stash`, `rebase` (Hard tier) — can land later in phase
- [ ] Deterministic setup (pinned env, author/committer dates)
- [ ] Snapshot serializer (vFS tree + refs/HEAD/index/object graph + history)
- [ ] Validation framework + initial validators (see `PROBLEM_SCHEMA.md` §4.1)
- [ ] Web Worker harness (browser) + Node harness (server) — identical results
- [ ] Reset-to-setup capability
- [ ] Unit tests: each command + each validator; determinism test

---

## Phase 4 — Problem Content Pipeline

- [ ] Finalize `content/problems/git/**` layout + a `_template/`
- [ ] Content schema validation (Zod) for `problem.yml` + md front-matter
- [ ] `content-sync`: ingest files → `problems` + `problem_translations`
      (upsert, unpublish-on-remove)
- [ ] `problems` API: list/search/filter/paginate (keyset), get-by-slug
      (localized + engine spec), bookmark toggle endpoint stub
- [ ] `pnpm problems:verify` script (engine runs solution.sh vs validators)
- [ ] CI gate: schema lint + unique slugs + both locales + solvability
- [ ] Author seed set: ~10 Easy, ~6 Medium, ~4 Hard (ja/en for each)

---

## Phase 5 — Problem Screen

**Frontend**
- [ ] 3-pane responsive layout (resizable splitters)
- [ ] Left: localized Markdown description + difficulty/tags + hints + bookmark
- [ ] Top-right: xterm.js console wired to engine Web Worker (stream I/O)
- [ ] Bottom-right: results panel (pass/fail, per-check feedback, diffs, history)
- [ ] Controls: Run, Submit, Reset sandbox, Reveal hint
- [ ] Loading/empty/error states; keyboard UX in console

**Backend**
- [ ] Prisma `submissions` + `user_problem_state` models + migrations
- [ ] `submissions` API: accept submission, **re-verify via engine**, persist
      verdict + checks, ignore client verdict for awarding
- [ ] Submission history endpoint
- [ ] Update `user_problem_state` (best status, attempts, solved_at)

---

## Phase 6 — Progress, Dashboard & Bookmarks

**Backend**
- [ ] Prisma `activity_days` + bookmark fields; migrations
- [ ] `progress` API: summary (totals + per difficulty), calendar (heatmap)
- [ ] Bookmarks: toggle + list endpoints
- [ ] Streak computation + `activity_days` rollup on solve

**Frontend**
- [ ] **Home/Dashboard** page
- [ ] Problem list (PrimeVue DataTable): pagination, filters (difficulty/tag/
      status), search, status chips (solved/attempted/bookmarked)
- [ ] Streak **calendar heatmap** widget
- [ ] Totals widgets (overall + per difficulty)
- [ ] Bookmarked problems list

---

## Phase 7 — Gamification (Badges & Ranks)

- [ ] Prisma `badges` + `user_badges` models + migrations
- [ ] Badge criteria as data (JSONB); evaluator service
- [ ] Event hooks (on submission passed / streak updated) → evaluate + award
- [ ] Seed achievements: first_solve, solve_10, easy/medium/hard mastery,
      streak_7/30, no_hints_hard, etc.
- [ ] Ranks/tiers derived from achievements/points
- [ ] Profile/dashboard badge + rank display (with i18n names/descriptions)
- [ ] `[~]` move evaluation to BullMQ/Redis worker if it gets heavy

---

## Phase 8 — Hardening, Observability & Launch

- [ ] Security: rate limits, CORS/CSP, refresh rotation review, `pnpm audit`/
      Dependabot, secrets hygiene
- [ ] Sentry (FE+BE), structured logging, uptime monitor, dashboards/alerts
- [ ] Performance: HTTP caching for published content, DB index review,
      scale-to-zero validation, bundle size budget
- [ ] i18n sweep (ja/en parity, including problem content) + a11y audit
- [ ] Playwright e2e: auth, solve flow, dashboard, settings
- [ ] `production` environment + protected deploy (approval, smoke tests,
      documented rollback) + DB backup policy
- [ ] Runbook / on-call basics, `docs/OPERATIONS.md`

---

## Phase 9 (Future) — Linux Module & Beyond

- [ ] Extend engine with Linux coreutils command set (reuse vFS/shell)
- [ ] `module: linux` content + problems; module switcher in UI
- [ ] `[~]` OAuth sign-in (Google/GitHub)
- [ ] `[~]` Leaderboards, daily challenge, discussions/solutions
- [ ] `[~]` Spaced-repetition review, teams/classrooms, more locales
