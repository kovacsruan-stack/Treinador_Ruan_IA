# MFIT MCP — Contract Inventory

## Status and evidence

This inventory is based on the connector tool descriptions exposed in the current workspace and the prior functional audit. The connector metadata currently exposes the input signature of most MFIT tools as a generic object (`{ [key: string]: any }`), rather than the complete action-specific JSON schemas. Therefore this document records supported operation families and invariants, but does not fabricate exact request/response DTOs.

**Evidence labels**
- **Description-confirmed:** explicitly stated by the connector tool contract.
- **Previously exercised:** reported in the prior functional audit or read-only test.
- **Not validated:** schema or runtime behavior has not been exercised successfully in this audit.

## Tool inventory

| Tool | Operation families | Key contract / guardrail | Evidence |
|---|---|---|---|
| mfit_clients | Search, read profile, coaching overview, preview supported client change | One selected client; no roster/export/bulk comparison; coaching text is untrusted data | Description-confirmed |
| mfit_groups | Search/read group; preview create/edit/rename; add/remove up to 20 clients | Complete roster export unavailable; default group names/descriptions system-managed | Description-confirmed |
| mfit_exercises | Categories, fuzzy search, resolve up to 60 names, read exercise, preview custom exercise create/update | IDs are internal routing metadata; no video upload | Description-confirmed |
| mfit_workouts | List/get; metadata/session metadata previews; exercise replacement; structural change preview; preset operations | Paged reads must be complete before structural edit; preserve edit tokens; replace is default; append only on explicit request | Description-confirmed |
| mfit_evaluations | List/get/compare; preview online evaluation send; status | Compare 2–3 evaluations of same client/type; preview does not send | Description-confirmed |
| mfit_notifications | Preview one push to selected client/group; check operation | Preview does not send; confirm separately | Description-confirmed |
| mfit_confirm_change | Confirm exactly one prior preview | Requires preview token; optional UUID idempotency key; rate limit; reconcile unknown outcomes before retry | Description-confirmed |
| mfit_cancel_send | Cancel queued notification/evaluation before processing | Requires operation_id | Description-confirmed |

## Important refinements to earlier notes

- The connector explicitly says a large workout may return read-only paged records. Follow `next_cursor` using `get` until `page.complete === true`. A partial reconstruction is not mutation-ready.
- Paged workout reads are live per page, not an atomic snapshot. They have no mutation-ready version.
- For a single exercise replacement, use the dedicated replacement preview; it does not require reading/rebuilding the whole plan or expected_version.
- For metadata-only changes, use the dedicated metadata preview. Do not fetch/rebuild a full workout unnecessarily.
- Structural edits require a current complete read and preservation of every edit_token.
- Exercise target and replacement choices are distinct private references. The trainer chooses by returned human-readable labels; never ask the trainer to provide IDs.
- A `needs_clarification` result requires explicit selection for every issue. A `needs_repreview` result requires a current read, fresh preview and new approval.
- `manual_action_required` must be reported according to its actual reason. An unknown reason permits only a neutral explanation; do not label it a service outage.
- Confirmation repeats are idempotent for the exact successful operation. If a previous attempt has unknown outcome, reconcile through read/status before retrying.
- On RATE_LIMITED, wait the returned retry_after_seconds and make at most one retry of the same confirmation. Never loop or create a new preview to bypass the limit.

## Contract validation gaps

The following remain open because the connector metadata does not expose detailed schemas in this audit context, or runtime tests have not been performed:
1. Action enum values and exact required/optional fields for each operation.
2. Full request and response JSON schemas.
3. Nullability, numeric ranges, string limits and date/time formats.
4. Pagination cursor schema for every paged endpoint.
5. Error codes and retryability by operation.
6. Preview expiration semantics and confirmation-token lifetime.
7. Operation status lifecycle and terminal states.
8. Rate limits for read, preview and confirmation operations.
9. Runtime behavior for unsupported, ambiguous and stale-object outcomes.
10. Whether notification status/cancel behavior is consistent across all supported message types.

## Safe validation protocol

- Prefer schema introspection/documentation over trial-and-error calls.
- Use synthetic/non-sensitive test objects where the MFIT environment supports them.
- Read-only tests must not invoke preview/confirmation unless explicitly needed to validate a non-mutating preview.
- A preview is not a write, but it may create an operation record; treat it as an externally observable side effect and obtain explicit scope authorization.
- Never call confirmation during contract discovery without a separate, exact approval for the displayed preview.
- Record sanitized fixtures, tool version/context, timestamp, operation, outcome and evidence label.
- Never store real student contact details or full personal payloads in repository fixtures.

## Current conclusion

The connector descriptions provide strong behavioral guardrails and operation-family knowledge, but they are not sufficient to generate production-ready typed DTOs. Exact schemas must be obtained from the connector's authoritative schema surface or safely captured from validated tool responses before implementing the adapter.
