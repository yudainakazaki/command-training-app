# content

**Content-as-code** problem definitions. Each problem is a folder under
`problems/<module>/<NNNN-slug>/`. The format and authoring workflow are defined
in `docs/PROBLEM_SCHEMA.md`.

- `problems/git/_template/` — copy this to start a new problem.
- `problems/git/0001-init-a-repo/` — a worked example.

A `content-sync` step ingests these into Postgres for serving; CI verifies every
problem is solvable by running its `solution.sh` through the engine.
