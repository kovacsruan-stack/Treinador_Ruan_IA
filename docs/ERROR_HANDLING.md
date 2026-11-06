# Integration Error Handling

## Normalized categories
| Category | Meaning | Required behavior |
|---|---|---|
| validation_error | Invalid input or schema | Show actionable field-level guidance when available; do not retry unchanged |
| not_found | Selected resource absent | Reconfirm selection; do not substitute |
| ambiguous_selection | Multiple possible matches | Ask trainer to choose by returned labels |
| needs_clarification | Provider requires explicit selection | Ask one focused question covering every unresolved choice |
| needs_repreview | Preview is stale or object changed | Re-read, preview again and request new approval |
| manual_action_required | Provider requires a manual step | Explain actual reason; do not label as outage |
| rate_limited | Provider throttled request | Honor retry_after_seconds; follow operation-specific retry rule |
| permission_denied | Actor lacks permission | Stop; do not attempt alternate access path |
| provider_unavailable | Provider reports unavailable | Retry only if operation is safe and policy permits |
| timeout | No timely response | For writes, outcome may be unknown; reconcile before retry |
| outcome_unknown | Confirmation result cannot be determined | Read affected object/status before any retry |
| unsupported_operation | Provider does not support requested action | Explain limitation; do not emulate through unsafe workaround |
| unknown_provider_error | Unclassified provider failure | Preserve sanitized code/correlation; fail closed |

## Retry policy
- Never retry writes blindly.
- Reads may be retried with bounded exponential backoff and jitter after classifying the failure.
- Confirmation: RATE_LIMITED means wait the specified interval and retry the same confirmation at most once.
- Unknown confirmation outcome: reconcile via read/status first; never assume no mutation occurred.
- Do not generate a new preview to bypass rate limits.
- Do not retry validation, permission, ambiguity or unsupported-operation failures without changing the cause.

## User-facing behavior
Return a concise status, what is known, what is not known, whether a mutation may have happened, and the safe next step. Do not expose provider tokens, IDs, cursors, stack traces or raw payloads.

## Observability
Capture sanitized category, provider code, correlation ID, operation name, duration, attempt count and final state. Exclude personal payloads, credentials and confirmation tokens.
