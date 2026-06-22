# packages/shared (`@app/shared`)

Shared **types, DTOs, and Zod schemas** used by both `apps/web` and `apps/api`
(e.g. problem spec types, submission payloads, API contracts). Keeps the
frontend and backend in lockstep.

Phase 1 exports: `Locale`, `Theme`, `Difficulty`, `PracticeModule`,
`HealthStatus`, `UserPreferences` (with their Zod schemas and defaults). Built
to ESM (`dist/`) and consumed by both apps.
