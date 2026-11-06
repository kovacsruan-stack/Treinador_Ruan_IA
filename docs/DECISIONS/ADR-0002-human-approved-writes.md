# ADR-0002 — Human-Approved External Writes

- Status: Accepted
- Date: 2026-11-06

## Context
MFIT operations can affect student plans, communications and records. An AI-generated action may be incomplete, ambiguous or based on stale context.

## Decision
Every external write follows preview → human review → explicit approval → confirmation of the exact preview → result verification. The model must not independently confirm an operation.

## Consequences
- Preview content is immutable after approval.
- A changed target or payload requires a new preview and approval.
- Unknown outcomes require reconciliation before retry.
- Idempotency is used where supported.
- User interface must clearly distinguish draft, previewed, approved, confirming, succeeded, failed and outcome-unknown states.
