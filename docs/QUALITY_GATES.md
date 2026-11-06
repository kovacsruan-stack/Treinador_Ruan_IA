# Quality Gates

A feature cannot be marked complete based only on code being written. Each gate requires evidence.

## Gate 1 — Specification
- Scope and non-goals documented.
- Data source and authority identified.
- Input/output contracts reviewed.
- Failure and ambiguity behavior defined.
- Privacy and safety impact assessed.

## Gate 2 — Implementation
- Typed boundaries and runtime validation.
- Domain rules independent of provider/AI SDK.
- No secrets in client bundles or source.
- Authorization enforced server-side.
- Errors normalized without hiding uncertainty.
- Logs redacted by design.

## Gate 3 — Tests
- Unit tests for business rules.
- Contract tests from authoritative schemas/fixtures.
- Integration tests for supported provider actions.
- Negative tests for permission, ambiguity, stale preview and partial data.
- Idempotency/reconciliation tests for writes.
- Regression tests for known inconsistencies.

## Gate 4 — Review
- Dependency and security review.
- Data minimization and retention review.
- Manual approval UX reviewed.
- Accessibility and usability checked.
- No unsupported provider assumptions.

## Gate 5 — Release
- Environment separation and secret management.
- Backups and restore drill.
- Monitoring and alerting.
- Rollback plan and runbook.
- Limited pilot with explicit success criteria.

## Status vocabulary
- not_started
- in_progress
- blocked
- implemented
- verified
- released

Only verified evidence may move a deliverable to verified. Documentation-only work is not an implemented product feature.
