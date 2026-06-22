# 3. TypeScript everywhere in a monorepo

- **Status:** Accepted
- **Date:** 2026-06-22

## Context
The engine must run in both the browser and on the server. We also want shared
types/DTOs/validation between frontend and backend, and minimal context
switching for a small team.

## Decision
Use **TypeScript across the whole stack** — Vue 3 frontend, NestJS backend, and
the shared `engine`/`shared`/`config` packages — organized as a **monorepo**
using **pnpm workspaces + Turborepo**.

## Consequences
- **Pros:** the engine and types are written once and reused everywhere; atomic
  cross-package changes in a single PR; cached, parallel task graph via Turbo;
  consistent tooling (ESLint/Prettier/Vitest).
- **Cons:** monorepo tooling has a learning curve; CI must be workspace-aware;
  a single language means we forgo best-of-breed libraries from other ecosystems
  (acceptable given the engine-sharing benefit).
- NestJS chosen over a lighter framework for built-in structure (DI, modules)
  that scales cleanly toward future service extraction.
