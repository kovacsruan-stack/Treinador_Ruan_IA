# MFIT Schema Validation Matrix

## Status legend
- **Description:** behavior documented by the currently exposed connector description.
- **Historical test:** prior audit/test result.
- **Pending:** exact schema or runtime behavior still needs validation.

| Tool | Operation / behavior | Request schema | Response schema | Runtime validation |
|---|---|---|---|---|
| mfit_clients | Search selected client | Pending | Pending | Historical test partial |
| mfit_clients | Read selected profile | Pending | Pending | Pending |
| mfit_clients | Coaching overview | Pending | Pending | Historical test |
| mfit_clients | Preview supported change | Pending | Pending | Pending |
| mfit_groups | Search/read one group | Pending | Pending | Historical test partial |
| mfit_groups | Preview group changes, max 20 membership edits | Pending | Pending | Historical audit |
| mfit_exercises | Categories/search/resolve (max 60)/read | Pending | Pending | Historical audit partial |
| mfit_exercises | Preview custom exercise create/update | Pending | Pending | Historical audit |
| mfit_workouts | List/get and paged read | Pending | Pending | Historical test partial |
| mfit_workouts | Metadata/session metadata preview | Pending | Pending | Pending |
| mfit_workouts | Exercise replacement preview | Pending | Pending | Pending |
| mfit_workouts | Structural preview | Pending | Pending | Historical audit |
| mfit_workouts | Preset search/get/preview/apply | Pending | Pending | Pending |
| mfit_evaluations | List/get/compare | Pending | Pending | Historical test partial |
| mfit_evaluations | Preview online send/status | Pending | Pending | Historical audit |
| mfit_notifications | Preview push/status | Pending | Pending | Historical audit |
| mfit_confirm_change | Confirm exactly one prior preview | Required confirmation_token (32–2048 chars); optional idempotency_key (UUID) | Pending | Description-confirmed; runtime pending |
| mfit_cancel_send | Cancel queued send before processing | operation_id (OperationId reference; exact primitive constraints pending) | Pending | Description-confirmed; runtime pending |

## Known invariants from tool descriptions
- Student queries are individual and bounded; do not construct rosters or bulk exports.
- Group membership mutation is limited to 20 clients per preview.
- Exercise name resolution is limited to 60 names per batch.
- Workout paged reads require cursor traversal until complete; pages are live, not atomic.
- Structural workout edits require complete read and preservation of edit tokens.
- Metadata-only edits and single-exercise replacement have dedicated preview operations.
- Append is allowed only when explicitly requested; replacement is the default.
- Evaluation comparison is limited to 2–3 evaluations of the same client/type.
- Evaluation send preview is for online evaluations.
- Notification preview sends nothing until confirmed.
- Confirmation applies exactly one preview; optional idempotency key is UUID.
- RATE_LIMITED confirmation: wait retry_after_seconds and retry the same confirmation at most once.
- Unknown confirmation outcome must be reconciled before retry.
- Clarification, re-preview and manual-action outcomes are distinct and must not be described as outages.

## Additional action-specific constraints captured from connector descriptions
- Client coaching overview is bounded to one selected client and 28 days; coaching load unit is unknown.
- Group membership preview supports up to 20 clients; full roster export is unavailable.
- Exercise name resolution supports up to 60 names per batch; no video upload.
- Workout action families include list, metadata preview, session metadata preview, single exercise replacement preview, structural get/preview, and preset search/get/preview/apply.
- Workout structural edits require complete paged reads and preserved edit tokens; paged reads are live per page, not atomic.
- Metadata-only and single-exercise replacement previews do not require a full workout read.
- Evaluation comparison supports 2–3 evaluations of the same client and type; send preview is online-only.
- Notification preview never sends; confirmation is a separate operation.
- Confirmation repeats are idempotent for the exact successful operation. RATE_LIMITED permits at most one retry after retry_after_seconds; unknown outcome requires reconciliation first.

## Required evidence to close a row
For each action: exact action name, required fields, optional fields, field constraints, response shape, nullability, error variants, pagination, side effects, idempotency and a sanitized fixture. No student-identifying values may be committed.
