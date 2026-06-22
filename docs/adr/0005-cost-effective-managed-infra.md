# 5. Cost-effective managed infrastructure

- **Status:** Accepted
- **Date:** 2026-06-22

## Context
The user base is small at launch but must scale. Fixed costs should be near zero
when idle, with a clear path to scale up. We also need two deployed environments
(`dev` → `production`) plus local dev.

## Decision
Adopt **managed, scale-to-zero / free-tier-friendly** services at launch:
- **Frontend (static SPA):** Cloudflare Pages (global CDN, free).
- **Backend API:** containerized (Docker) on Fly.io or Railway (small / scale-to-
  zero instances).
- **Database:** Neon serverless Postgres (scale-to-zero, branchable per env).
- **Object storage/CDN:** Cloudflare R2 (no egress fees) + Cloudflare CDN.
- **CI/CD:** GitHub Actions with `dev` and `production` environments.
- **Redis** (cache/queues) is deferred to Phase 6+ when traffic warrants it.

## Consequences
- **Pros:** minimal idle cost; generous free tiers; the API Docker image keeps us
  portable to AWS ECS Fargate / GKE + RDS/Aurora when we outgrow the launch tier.
- **Cons:** free tiers have limits (cold starts, quotas) that need monitoring;
  multi-vendor setup (Cloudflare + Fly/Railway + Neon) adds some operational
  surface; mitigated by IaC/config-as-code and clear runbooks.
- The client-heavy engine (ADR-0002) keeps server/compute costs low regardless
  of user growth.
