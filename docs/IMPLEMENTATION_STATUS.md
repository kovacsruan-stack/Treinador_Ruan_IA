# Implementation Status

Updated: 2026-11-06

## Implemented in the core foundation branch
- Strict TypeScript compiler configuration.
- Domain error type with stable error codes.
- Fact provenance model distinguishing source, confidence and completeness.
- Activity snapshot model that preserves unknown values instead of coercing missing data to zero.
- Explicit warning that missing MFIT records do not prove real-world inactivity.
- Tenant-scoped student read use-case behind a provider-independent port; tenant identity is required at the application boundary.
- Approval policy requiring a non-expired preview and approval bound to the exact proposal fingerprint.
- Confirmation use-case with stable UUID idempotency key and reconciliation after uncertain provider responses.
- Explicit proposal state machine blocking confirmation before approval and transitions out of terminal states.
- Unit tests for missing-vs-zero, invalid date windows, approval mismatch, no-approval rejection and unknown-outcome reconciliation.
- Training prescription validation with bounded sets/repetitions/duration/RPE/rest inputs and runtime validation of audience, modality and safety enums.
- Publication gate for Kids supervision and unresolved pain/restriction reports; this is a review gate, not a diagnosis.
- Evaluation comparison restricted to the same student and evaluation kind, with incompatible or missing metrics excluded.
- Student profile completeness calculator that distinguishes missing, not assessed and not applicable fields.
- Training plan validation with date ordering, unique session identifiers, and Kids/safety publication gates.
- Weekly prescribed-set summaries by exercise and scheduled weekday; explicitly not an estimate of effective volume or recovery.
- Append-only audit event contract with conservative metadata redaction guards.
- Tenant-scoped persistence ports for audit events, approval records and transaction boundaries.
- Append-audit application use case that enforces tenant match and executes repository append inside the tenant transaction boundary.
- Tests proving cross-tenant audit events are rejected before persistence and that the exposed audit repository contract has no update/delete operation.
- Explicit provider capability registry distinguishing supported, unsupported and unverified operations.
- Application use cases for tenant-scoped evaluation comparison, student profile completeness and training-plan summaries.
- Fail-closed provider capability policy: unregistered, unsupported and unverified operations cannot pass the application gate.
- Deny-by-default role permission policy for owner, trainer, assistant and viewer roles.
- Approval timestamps are checked against the confirmation clock; future-dated approvals are rejected.
- Hardened calendar-date validation and immutable training-plan snapshots.
- Reconciliation is also performed when the provider explicitly returns an uncertain outcome.
- Automated tests for audit safety, provider capability registry and application use cases.
- GitHub Actions CI previously validated strict TypeScript typecheck and 43 tests; the latest audit append change is awaiting CI verification.
- GitHub Actions workflow for typecheck and tests.

## Intentionally not implemented
- MFIT adapter implementation: exact action DTO schemas and runtime behavior remain unverified.
- Authentication, tenant isolation and authorization persistence.
- Database and migrations.
- API transport, UI, scheduler and AI orchestration.
- Real provider writes or deploy configuration.

These are intentional boundaries, not hidden TODO implementations. Do not replace unknown MFIT contracts with guessed payloads.
