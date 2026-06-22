# Problem Schema (Content-as-Code)

The product must scale to an **indefinite number of problems**. We treat
problems as **versioned content in the repo** (`content/problems/`), reviewed via
PRs, validated in CI, then synced into Postgres for fast querying.

This doc defines the on-disk format and the validation framework contract.

---

## 1. Directory layout

```
content/
  problems/
    git/                              # module (git first; linux later)
      0001-init-a-repo/
        problem.yml                   # metadata + spec (setup, validators)
        en.md                         # English description (+ hints)
        ja.md                         # Japanese description (+ hints)
        solution.sh                   # reference solution (CI must pass it)
        fixtures/                     # optional large seed files
      0002-stage-and-commit/
        ...
```

- One folder per problem. Folder name = `NNNN-slug` for ordering + readability.
- `slug` is the stable public id used in URLs (`/problems/init-a-repo`).
- Numbering is for humans; difficulty/ordering in the app comes from metadata,
  not the number.

---

## 2. `problem.yml`

```yaml
slug: init-a-repo
module: git                      # git | linux(future)
difficulty: easy                 # easy | medium | hard
tags: [basics, init]
estimatedMinutes: 3
version: 1                       # bump when spec changes (cache busting)
published: true

# --- Sandbox setup: deterministic initial state ---
setup:
  # fixed env so commit hashes / dates are reproducible for grading + CI
  env:
    GIT_AUTHOR_NAME: "Dojo"
    GIT_AUTHOR_EMAIL: "dojo@example.com"
    GIT_AUTHOR_DATE: "2020-01-01T00:00:00Z"
    GIT_COMMITTER_NAME: "Dojo"
    GIT_COMMITTER_EMAIL: "dojo@example.com"
    GIT_COMMITTER_DATE: "2020-01-01T00:00:00Z"
  cwd: /home/dojo/project
  # files to seed into the virtual filesystem
  files:
    - path: README.md
      content: "# My Project\n"
  # commands run to build the starting repo state (optional)
  commands: []

# --- What the user must achieve, expressed as validators ---
# Validators run against the post-submission snapshot (vFS + git state).
validators:
  - type: gitRepoExists
    path: .
  - type: commandSucceeds            # re-runs read-only checks on final state
    run: "git rev-parse --is-inside-work-tree"

# Optional grader hints surfaced to the UI on failure
feedback:
  onFail: "Make sure you run `git init` inside the project directory."
```

### Notes
- `problem.yml` carries **only the engine spec + metadata**. Human-readable
  text lives in `en.md` / `ja.md` (kept out of YAML for easy translation).
- `setup.env` pins author/committer identity and dates → **reproducible commit
  hashes**, which validators and CI can rely on.

---

## 3. Localized description files (`en.md`, `ja.md`)

Front-matter for the title + hints; body is the Markdown description.

```markdown
---
title: "Initialize a Repository"
hints:
  - "Every Git project starts with one command."
  - "Run it from inside the project folder."
---

You've just created a new project folder. Turn it into a Git repository so you
can start tracking changes.

**Task:** Initialize a new Git repository in the current directory.
```

- Missing locale → fall back to `en`.
- Stored at sync time into `problem_translations`.

---

## 4. Validation framework

Validators are **declarative checks** evaluated by `@app/engine` against the
final snapshot. They are pure and deterministic. A submission **passes** only if
**all** validators pass. Each returns `{ ok, message, expected?, actual? }` so
the UI can render granular feedback and diffs.

### 4.1 Built-in validator types (initial set)

| `type` | Checks |
| --- | --- |
| `gitRepoExists` | A git repo exists at `path`. |
| `branchExists` | Branch `name` exists (optionally points at `commitRef`). |
| `currentBranch` | `HEAD` is on branch `name`. |
| `headAtRef` | `HEAD` resolves to `ref` (branch/tag/sha). |
| `commitCount` | Number of commits on `ref` equals/≥/≤ `n`. |
| `commitMessageMatches` | Commit `ref` message matches string/regex. |
| `fileExists` / `fileAbsent` | Path present/absent in vFS. |
| `fileContentMatches` | File at `path` equals / matches regex. |
| `fileTracked` / `fileStaged` / `fileModified` | Index/worktree status of `path`. |
| `tagExists` | Tag `name` exists (optionally annotated, points at `ref`). |
| `mergedInto` | `source` branch is merged into `target`. |
| `remoteConfigured` | Remote `name` with `url` exists. |
| `workingTreeClean` | No uncommitted changes. |
| `commandSucceeds` | A whitelisted read-only command exits 0 (and optional stdout match). |
| `commandOutputMatches` | stdout/stderr of user's last (or named) command matches. |

The set is **extensible**: a new validator is a small TS class implementing
`Validator.evaluate(snapshot, params)` registered in the engine.

### 4.2 Composition
```yaml
validators:
  - type: currentBranch
    name: feature/login
  - type: commitCount
    ref: feature/login
    op: ">="
    n: 2
  - type: fileContentMatches
    path: app.js
    regex: "export function login"
```

---

## 5. Reference solution & CI gate

- `solution.sh` is the canonical sequence of commands that solves the problem.
- **CI gate**: for every problem, the engine (a) runs `setup`, (b) runs
  `solution.sh`, (c) runs `validators` → **must all pass**. This guarantees
  every shipped problem is solvable and graded correctly.
- CI also checks: schema validity, unique slugs, both `en.md`/`ja.md` present,
  difficulty/tags in allowed sets.

---

## 6. Sync into the database

A `content-sync` step (CI + on API boot) ingests `content/problems/**`:
- Upserts `problems` (slug, module, difficulty, tags, version, spec JSONB).
- Upserts `problem_translations` (title, description_md, hints) per locale.
- Marks removed problems unpublished (never hard-deleted → keeps submission
  history valid).

This separation (files for authoring, DB for serving) is what makes the catalog
**scale to an indefinite number of problems** while staying reviewable.

---

## 7. Authoring workflow (summary)

```
1. Copy a template folder under content/problems/git/NNNN-slug/
2. Fill problem.yml + en.md + ja.md + solution.sh
3. Run `pnpm problems:verify` locally (engine runs solution vs validators)
4. Open PR → CI verifies + previews → review → merge
5. content-sync publishes it to dev, then production
```
