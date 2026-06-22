# 2. Browser-based git simulation engine

- **Status:** Accepted
- **Date:** 2026-06-22

## Context
The product's core is an interactive console that behaves like a local shell
with a real filesystem and git. Two approaches exist:
1. Run real `git` in per-session server-side sandboxes/containers.
2. Simulate the filesystem + git **in the browser**.

Constraints: must feel instant, be cost effective, scale to many users, and not
expose us to arbitrary remote code execution.

## Decision
Build a shared TypeScript engine (`packages/engine`) that runs a **virtual
filesystem + shell interpreter + git (via isomorphic-git)** entirely in the
**browser (Web Worker)**. The **same engine** runs on **Node** to re-verify a
submission's recorded command history server-side before awarding progress.

## Consequences
- **Pros:** near-zero server compute for execution → cheap + highly scalable;
  no RCE risk on our infra; instant feedback; one codebase for client + server
  grading.
- **Cons:** we curate the supported command surface (not 100% of real git);
  some plumbing may need stubs; engine correctness/determinism is critical and
  must be heavily tested (incl. CI running each problem's reference solution).
- Server-side re-verification protects against client tampering.
- Generalizes to a future Linux module (reuse vFS/shell, add coreutils).
