# ADR-0003 — Defer Technology Stack Selection

- Status: Accepted
- Date: 2026-11-06

## Context
The project is still validating MFIT contracts, operational limits, privacy requirements and application scope. Premature stack selection can create avoidable coupling and rework.

## Decision
Do not commit to a frontend, backend, database, queue, hosting platform or AI provider until the integration contract and non-functional requirements are sufficiently validated. Internal domain contracts remain language-neutral for now.

## Consequences
- No application scaffold or production code is introduced in this stage.
- The next architecture decision must compare viable options against security, maintainability, cost, deployment and integration requirements.
- The decision must be recorded as a new ADR before scaffolding.
