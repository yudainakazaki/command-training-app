# Roadmap

A phased plan to build **CommandDojo** (Git module first). Each phase ends with a
demoable, deployable increment. Phases are ordered by dependency, not calendar
time. The detailed, checkbox-level breakdown lives in `docs/TODO.md`.

> Legend: each phase lists its **Goal**, **Key deliverables**, and **Exit
> criteria** (definition of done).

---

## Phase 0 — Foundations & Planning  ✅ (this PR)

**Goal:** A shared understanding and an initialized repo.

- Roadmap, TODO list, system design, tech stack, problem schema, ADRs.
- Repo initialized with monorepo skeleton, `.gitignore`, CI placeholder, README.

**Exit criteria:** Docs reviewed; repo scaffold merged to `main`.

---

## Phase 1 — Monorepo & Walking Skeleton

**Goal:** End-to-end "hello world" across the whole stack on the `dev`
environment.

**Key deliverables**
- pnpm + Turborepo monorepo wired (`apps/web`, `apps/api`, `packages/*`).
- `apps/web`: Vue 3 + Vite + TypeScript + PrimeVue + Tailwind, white base theme,
  dark/light toggle, vue-i18n with `en`/`ja` skeleton, app shell + routing.
- `apps/api`: NestJS app with `/health`, config, Prisma + Postgres connection.
- Local dev via Docker Compose (Postgres). Shared `packages/config`,
  `packages/shared` (types).
- CI: install → lint → typecheck → test → build.

**Exit criteria:** SPA calls API `/health` successfully on `dev`; theme + locale
toggles work; CI green.

---

## Phase 2 — Auth & Accounts

**Goal:** Users can register, log in, and manage their profile.

**Key deliverables**
- `auth` module: register/login, JWT access + rotating refresh, argon2 hashing,
  route guards (FE + BE).
- `users` module + **Settings page**: profile edit, preferences (locale, theme)
  persisted to DB.
- Prisma schema for `users`.

**Exit criteria:** A user can sign up, log in, edit profile/preferences, and stay
logged in across refresh; preferences persist server-side.

---

## Phase 3 — Engine Core (`@app/engine`)

**Goal:** A working in-browser shell + git simulation with validation, runnable
in a Web Worker and on Node.

**Key deliverables**
- Virtual filesystem + shell interpreter (`ls`, `cd`, `pwd`, `cat`, `echo`,
  `touch`, `mkdir`, `rm`, `mv`, `cp`, `clear`, `help`).
- Git command set via isomorphic-git (Easy/Medium scope: `init`, `status`,
  `add`, `commit`, `log`, `branch`, `checkout/switch`, `diff`, `restore`,
  `reset`, `rm`, `mv`, `tag`, `merge`, simulated `remote/clone/fetch/push`).
- Snapshot + validation framework with the initial validator set.
- Deterministic setup (pinned env/dates). Web Worker harness + Node harness.
- Unit tests per command + validator.

**Exit criteria:** Given a problem spec, the engine runs setup, accepts commands,
snapshots state, and returns validator results — identically in browser and Node.

---

## Phase 4 — Problem Content Pipeline

**Goal:** Author problems as code and serve them.

**Key deliverables**
- `content/problems/git/**` schema (per `PROBLEM_SCHEMA.md`) + a template.
- `problems`/`content-sync` modules: ingest files → `problems` +
  `problem_translations`; list/search/paginate/filter API; localized fetch.
- `pnpm problems:verify` + CI gate: run each reference solution through the
  engine and assert validators pass; schema lint.
- Seed initial set (e.g. ~10 Easy, ~6 Medium, ~4 Hard).

**Exit criteria:** Problems load from files into DB; API lists/filters them;
CI fails if any problem is unsolvable or malformed.

---

## Phase 5 — Problem Screen (the core experience)

**Goal:** The LeetCode-style solving experience.

**Key deliverables**
- 3-pane layout: left description (localized Markdown + hints + bookmark),
  top-right xterm.js console wired to the engine worker, bottom-right results.
- Run / Submit / Reset / Reveal-hint controls.
- `submissions` module: persist submission, **re-verify server-side** via the
  engine, return verdict + per-check feedback; submission history.

**Exit criteria:** A user solves a real problem end-to-end; the server confirms
the verdict; the result + history render.

---

## Phase 6 — Progress, Dashboard & Bookmarks

**Goal:** The Home page with progress tracking.

**Key deliverables**
- `progress` module: solved totals (overall + per difficulty), streak calendar
  data, `activity_days` rollup.
- Bookmarks (toggle + list).
- **Home/Dashboard**: problem list with status chips, streak heatmap calendar,
  totals widgets, bookmarked list.

**Exit criteria:** Solving updates totals + streak; dashboard reflects real data;
bookmarks work.

---

## Phase 7 — Gamification (Badges & Ranks)

**Goal:** Achievements that reward progress.

**Key deliverables**
- `badges` module: data-defined criteria, event-driven evaluation (sync at
  launch), award + profile display; ranks/tiers derived from achievements.
- Badge catalog + initial achievements (first solve, per-difficulty mastery,
  streaks, no-hints, etc.). Optional BullMQ/Redis if evaluation grows.

**Exit criteria:** Badges award correctly on qualifying events and show on the
profile; ranks reflect progress.

---

## Phase 8 — Hardening, Observability & Production Launch

**Goal:** Production-ready quality.

**Key deliverables**
- Security pass (rate limiting, CORS/CSP, refresh rotation, dependency audit).
- Sentry (FE+BE), structured logs, uptime checks, error budgets.
- Performance/cost tuning (CDN caching, DB indexes, scale-to-zero validation).
- Full i18n sweep (ja/en parity), accessibility pass, e2e suite.
- `production` environment + release process (approval, smoke tests, rollback).

**Exit criteria:** Green CI, passing e2e, monitored production deploy with a
documented rollback.

---

## Phase 9 (Future) — Linux Command Module & Beyond

**Goal:** Generalize from Git to Linux commands (and more).

**Candidates**
- `linux` module: extend the shell/coreutils command set; reuse engine + schema.
- OAuth sign-in, leaderboards, problem discussions/solutions, daily challenge,
  spaced-repetition review, teams/classrooms, more locales.

**Exit criteria:** A new module ships purely as engine command additions +
content, with no architectural rewrite.

---

## Milestone view

| Milestone | Phases | Outcome |
| --- | --- | --- |
| **M1 — Skeleton** | 0–1 | Deployable empty app on `dev`, theming + i18n. |
| **M2 — Accounts** | 2 | Auth + settings. |
| **M3 — Engine** | 3 | Git simulation + validation. |
| **M4 — Content** | 4 | Problems as code, served + CI-verified. |
| **M5 — Solve** | 5 | Full problem-solving experience. |
| **M6 — Progress** | 6 | Dashboard, streaks, bookmarks. |
| **M7 — Game** | 7 | Badges + ranks. |
| **M8 — Launch** | 8 | Production-ready. |
| **M9 — Expand** | 9 | Linux module + extras. |
