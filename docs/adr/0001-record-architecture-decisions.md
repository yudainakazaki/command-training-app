# 1. Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-06-22

## Context
We are starting a greenfield project and want a lightweight, durable record of
why key technical choices were made, so future contributors understand the
reasoning and can revisit decisions deliberately.

## Decision
We will use Architecture Decision Records (ADRs), one Markdown file per
decision, stored in `docs/adr/`, numbered sequentially. ADRs are immutable; a
changed decision is captured by a new ADR that supersedes the previous one.

## Consequences
- Decisions are discoverable and reviewable via PRs.
- Slight overhead to write an ADR per significant decision.
- Onboarding and future audits are easier.
