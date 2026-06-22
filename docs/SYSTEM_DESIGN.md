# System Design

> Read alongside `docs/TECH_STACK.md` (the "what") and `docs/PROBLEM_SCHEMA.md`
> (problem content model). This document covers the "how": architecture,
> components, the console/git engine, data model, APIs, and cross-cutting
> concerns.

---

## 1. Goals & non-goals

**Goals**
- "LeetCode for Git": browse problems by difficulty (Easy/Medium/Hard), solve
  them in an interactive console, get graded, track progress.
- Unbounded number of problems (scalable content pipeline).
- Accounts + progress (streak calendar, solved counts, bookmarks, badges).
- Cheap to run small, cheap to scale up.
- i18n (ja/en), white-base UI with dark/light mode.

**Non-goals (for now)**
- Linux command module (architected for, but built later — the engine and
  problem schema are designed to generalize from `git` to other "modules").
- Real-time multiplayer / social features.
- Mobile native apps (responsive web only).

---

## 2. High-level architecture

A **client-heavy** design: the expensive part (running commands) happens in the
browser, the backend stays thin (auth, content, progress, verification). This is
what makes the product cheap to operate.

```
Browser SPA ──REST/JSON(JWT)──▶ NestJS API ──▶ Postgres
   │  (engine in Web Worker)         │  (re-verify via @app/engine)
   └─ instant local grading          └──▶ Redis (Phase 6+: jobs/cache)
content/problems/*  ──CI sync──▶ Postgres (metadata) + R2 (fixtures)
```

### Why thin backend?
- Interactive console latency must feel local → must run client-side.
- Server compute per keystroke would be costly and unscalable.
- Backend only does cheap, bursty work (CRUD + occasional re-verification).

---

## 3. The Console / Git Engine (`@app/engine`)

A shared TypeScript package, the heart of the product.

### 3.1 Responsibilities
1. **Virtual filesystem (vFS)** — in-memory POSIX-like FS (files, dirs,
   permissions-lite, working directory). Backed by `memfs`/`lightning-fs`.
2. **Shell interpreter** — parses a command line (args, quoting, simple pipes
   later) and dispatches to built-ins: `ls`, `cd`, `pwd`, `cat`, `echo`,
   `touch`, `mkdir`, `rm`, `mv`, `cp`, `clear`, `help`. Unknown → error like a
   real shell.
3. **Git engine** — `git` subcommands via **isomorphic-git**: `init`, `status`,
   `add`, `commit`, `log`, `branch`, `checkout`/`switch`, `merge`, `reset`,
   `restore`, `diff`, `rm`, `mv`, `stash`, `tag`, `remote`, `clone`/`fetch`/
   `pull`/`push` (against *simulated* remotes), `rebase` (Hard tier).
4. **State snapshot** — produce a serializable snapshot of the world: vFS tree +
   git refs/HEAD/index/object graph + command history + stdout/stderr.
5. **Validation framework** — run a problem's **validators** against the
   snapshot and return pass/fail + per-check feedback.

### 3.2 Execution model
- Runs inside a **Web Worker** so a long command never freezes the UI.
- The main thread (xterm.js) sends command strings; the worker streams back
  output and, on submit, the final snapshot.
- The **same engine** is imported by the NestJS API to **re-run the recorded
  command history** server-side and confirm the result before persisting a
  "solved" status (anti-cheat / integrity).

### 3.3 Problem lifecycle in the engine
```
load problem ─▶ run `setup` (commands/seed FS+repo) ─▶ user interacts
            ─▶ on Submit: snapshot ─▶ run validators ─▶ {passed, checks[]}
```
- **Deterministic**: setup seeds fixed timestamps/authors so commit hashes and
  results are reproducible (critical for grading and CI).
- **Reset**: user can reset the sandbox to the initial `setup` state anytime.

### 3.4 Generalization to Linux module (future)
The shell interpreter + vFS already model a Linux-ish environment. A future
"linux" module reuses the vFS + shell, swaps the git command set for additional
coreutils, and reuses the same problem schema + validation framework. The
`module` field on problems makes this a content concern, not a rewrite.

---

## 4. Frontend application

### 4.1 Pages (from the brief)
1. **Home / Dashboard**
   - Problem list: PrimeVue `DataTable` with server-side pagination, filter by
     difficulty/tag/status, search. Status chips: solved / attempted / bookmarked.
   - Progress widgets: **streak calendar** (heatmap, like GitHub contributions),
     **total solved** (overall + per difficulty), bookmarked problems list.
2. **Problem screen** (LeetCode 3-pane layout)
   - **Left**: localized problem description (Markdown), constraints, hints,
     difficulty, tags, bookmark toggle.
   - **Top-right**: virtual **console** (xterm.js) wired to the engine worker.
   - **Bottom-right**: **submission result** — pass/fail, per-check feedback,
     diff of expected vs actual where helpful, run history.
   - Controls: Run, Submit, Reset sandbox, Reveal hint.
3. **Settings**
   - Profile (display name, avatar, bio), account (email/password), preferences
     (language ja/en, theme light/dark/system).

### 4.2 Cross-cutting FE
- **State**: Pinia stores (`auth`, `user`, `preferences`); **Vue Query** for
  server data (problems, progress, submissions).
- **i18n**: `vue-i18n` with lazy-loaded `en`/`ja` bundles; problem content
  localized server-side by `Accept-Language`/user preference.
- **Theme**: white base, Tailwind `dark:` + PrimeVue theme tokens; persisted.
- **Routing/guards**: public (landing, auth), authenticated (dashboard,
  problem, settings).
- **Accessibility**: PrimeVue components are ARIA-friendly; keyboard-first
  console.

---

## 5. Backend services (NestJS modules)

Single deployable (modular monolith) at launch; modules are seams for future
extraction into services.

| Module | Responsibilities |
| --- | --- |
| `auth` | Register/login, JWT issue/refresh/rotate, password reset, OAuth (later). |
| `users` | Profile, preferences (language/theme), account management. |
| `problems` | List/search/paginate/filter, fetch one (localized), serve setup/validator payloads to the client engine. |
| `submissions` | Accept a submission (command history + client result), **re-verify with `@app/engine`**, persist verdict. |
| `progress` | Solved counts, streak calendar data, per-difficulty stats, bookmarks. |
| `badges` | Achievement definitions, evaluate on events, award + expose to profile. |
| `content-sync` | Ingest `content/problems/*` into DB (run in CI/CD and on boot). |
| `health` | Liveness/readiness, metrics. |

### Why modular monolith first?
- Cheapest to run and operate at low traffic; one image, one DB.
- Clear module boundaries → can extract `submissions`/`engine-verify` into a
  separate worker/service when CPU-bound verification grows.

---

## 6. Data model (Postgres, via Prisma)

Core tables (simplified):

```
users(id, email[unique], password_hash, display_name, avatar_url, bio,
      locale, theme, created_at, updated_at)

problems(id, slug[unique], module['git'], difficulty['easy'|'medium'|'hard'],
         estimated_minutes, content_version, source_path, is_published,
         created_at, updated_at)
problem_translations(id, problem_id→problems, locale, title, description_md,
                     hints_md[], UNIQUE(problem_id, locale))
problem_tags(problem_id→problems, tag)                 -- many-to-many
-- heavy fields (setup script, validators) loaded from content files / R2,
-- cached in DB as JSONB for serving: problems.spec JSONB

submissions(id, user_id→users, problem_id→problems, status['passed'|'failed'],
            command_history JSONB, checks JSONB, engine_version, duration_ms,
            created_at)

user_problem_state(user_id→users, problem_id→problems,
                   best_status, solved_at, attempts, is_bookmarked,
                   PRIMARY KEY(user_id, problem_id))

activity_days(user_id→users, day[date], solved_count,
              PRIMARY KEY(user_id, day))             -- powers streak calendar

badges(id, code[unique], name_i18n JSONB, description_i18n JSONB, icon, tier,
       criteria JSONB)
user_badges(user_id→users, badge_id→badges, awarded_at,
            PRIMARY KEY(user_id, badge_id))
```

**Indexes**: `problems(difficulty, is_published)`, `problems(module)`,
`problem_tags(tag)`, `submissions(user_id, created_at)`,
`user_problem_state(user_id, best_status)`, `activity_days(user_id, day)`.

**Scaling notes**: problem *metadata* in Postgres scales to very large catalogs
(indexed pagination/keyset). Bulky problem *specs* are JSONB/R2 and CDN-cached.

---

## 7. Key API endpoints (REST, all JSON, JWT unless public)

```
POST   /auth/register                 (public)
POST   /auth/login                    (public)
POST   /auth/refresh                  (public, refresh token)
POST   /auth/logout

GET    /me
PATCH  /me                            (profile)
PATCH  /me/preferences                (locale, theme)

GET    /problems?difficulty&tag&status&q&cursor&limit   (list/search/paginate)
GET    /problems/:slug                (localized; includes engine spec)
POST   /problems/:slug/bookmark       (toggle)

POST   /submissions                   (body: problemSlug, commandHistory, clientResult)
GET    /submissions?problemSlug&cursor

GET    /progress/summary              (totals + per-difficulty)
GET    /progress/calendar?from&to     (streak heatmap data)

GET    /badges                        (catalog)
GET    /me/badges
```

- **Pagination**: keyset/cursor-based for problem lists and history.
- **Localization**: `Accept-Language` header or user preference selects
  translation; falls back to `en`.
- **Anti-cheat**: `/submissions` ignores the client verdict for awarding —
  server re-runs `commandHistory` through `@app/engine` and trusts only that.

---

## 8. Gamification (badges & ranks)

- **Badges** defined as data (`badges.criteria` JSONB), e.g. `first_solve`,
  `solve_10`, `easy_master`, `hard_first_blood`, `streak_7`, `streak_30`,
  `no_hints_hard`, `polyglot` (future, git+linux).
- Evaluated on domain **events** (submission passed, streak updated). At launch:
  synchronous evaluation in the request path (cheap). At scale: emit events to a
  **BullMQ** queue, evaluate in a worker.
- **Ranks** = tiers derived from badge points / solved counts (e.g.
  Novice → Apprentice → Journeyman → Master), shown on profile.

---

## 9. Cross-cutting concerns

- **Security**: argon2 hashing; short-lived access JWT + rotating refresh
  (httpOnly cookie or secure storage); rate limiting; input validation (Zod);
  CORS locked to known origins; **no server-side arbitrary command execution**
  (engine runs only curated commands on a vFS); CSP headers.
- **Observability**: Sentry (FE+BE), structured JSON logs, request IDs,
  `/health` endpoints; basic uptime monitoring.
- **Performance/cost**: SPA on CDN; API scale-to-zero or tiny instance; DB
  scale-to-zero (Neon); aggressive HTTP caching for published problem content;
  engine work offloaded to the client.
- **Testing**: engine unit tests per command; **every problem's reference
  solution is executed in CI** to guarantee solvability; e2e for the three
  pages; contract tests for the API.
- **i18n/content**: UI strings in `vue-i18n`; problem text in
  `problem_translations`; missing locale → English fallback.

---

## 10. Environments & deployment flow

```
local  ── docker-compose (postgres, redis) + vite + nest dev
  │  merge to main
  ▼
dev    ── GitHub Actions: lint+typecheck+test+build → deploy API (Fly/Railway)
  │                                                  → deploy SPA (CF Pages)
  │  tag release / manual approval
  ▼
prod   ── same pipeline, protected environment, smoke tests + rollback
```

DB migrations run via Prisma in the deploy job (guarded, with backups on prod).
Content sync (`content/problems/*` → DB) runs as a CI step and on boot, and is
validated by executing reference solutions through the engine.
