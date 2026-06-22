# 4. Problems as content-as-code

- **Status:** Accepted
- **Date:** 2026-06-22

## Context
The catalog must scale to an indefinite number of problems, support i18n
(ja/en), and remain easy to review and guarantee solvable. We must also serve
and filter problems efficiently at runtime.

## Decision
Store problems as **versioned files in the repo** (`content/problems/<module>/
<NNNN-slug>/`) containing metadata + engine spec (`problem.yml`), localized
descriptions (`en.md`, `ja.md`), and a reference `solution.sh`. A
**content-sync** step ingests these into Postgres (`problems` +
`problem_translations`) for fast querying; bulky fixtures live as files / on R2.

## Consequences
- **Pros:** adding a problem = a reviewable PR; diffable history; CI can run each
  reference solution through the engine to **prove solvability**; DB indexing
  gives fast pagination/filter/search; clean separation of authoring vs serving.
- **Cons:** a sync step is required between files and DB; two sources of truth
  must be kept consistent (mitigated by sync running in CI and on boot).
- Translations are file-based and easy to contribute.
- The `module` field lets the same pipeline serve future Linux problems.
