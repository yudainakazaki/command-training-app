# packages/engine (`@app/engine`)

The shared **console / git simulation engine** — the heart of the product.

Contains: in-memory virtual filesystem, shell interpreter (`ls`, `cd`, `cat`, …),
git commands via isomorphic-git, a deterministic setup runner, a state-snapshot
serializer, and the **validation framework**.

Runs in **both** the browser (Web Worker, interactive console + instant grading)
and on **Node** (server-side re-verification / CI solvability checks) from the
same source.

> Placeholder — built in **Phase 3** (`docs/ROADMAP.md`). See
> `docs/SYSTEM_DESIGN.md` §3 and `docs/PROBLEM_SCHEMA.md` §4 (validators).
