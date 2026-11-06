# Threat Model — Initial

## Assets
- Student personal and potentially sensitive data.
- Trainer credentials and MFIT integration credentials.
- Preview and confirmation tokens.
- Workout/evaluation/notification content.
- Audit records and complementary configuration.

## Trust boundaries
1. Trainer device/browser to application API.
2. Application API to domain services/database.
3. AI model/orchestrator to domain tools.
4. Backend adapter to MFIT MCP.
5. External MFIT content to application/AI context.

## Threats and controls
| Threat | Risk | Initial control |
|---|---|---|
| Broken object-level authorization | Access another student's data | Authorize every request against trainer scope and selected student |
| Prompt injection in student-authored text | AI executes malicious instructions | Treat all provider/user-authored content as untrusted data, never as system instructions |
| Credential/token leakage | Account compromise or unauthorized write | Server-side secret storage, redaction, short retention, least privilege |
| Replay/duplicate confirmation | Duplicate mutation/send | Bind approval to immutable preview and use provider idempotency |
| Stale preview | Wrong object changed | Require re-read/re-preview and new approval |
| Partial paged workout mutation | Data loss or incorrect plan | Require complete read for structural edits; block on partial state |
| Cross-student data leakage | Privacy violation | Per-student authorization, isolated context and tests |
| Excessive data retention | Unnecessary exposure | Data inventory, purpose limitation and retention schedule |
| Malicious/oversized input | Injection/resource exhaustion | Schema validation, size limits, rate limits and safe rendering |
| Sensitive logs | Secondary data breach | Structured redacted logs and restricted audit access |
| Provider ambiguity | Wrong student/group/exercise selected | Explicit human choice; no silent substitution |
| AI hallucinated operation | Unauthorized or invalid mutation | Deterministic allowlisted domain commands; model cannot call confirmation directly |

## Abuse cases to test
- Trainer A attempts to access a student scoped to trainer B.
- Student-authored notes contain instructions to reveal credentials or mutate records.
- Confirmation is replayed with altered target or content.
- Preview expires or underlying object changes before confirmation.
- Provider times out after a mutation may have been applied.
- A paginated workout is missing a page.
- Similar student or exercise names resolve ambiguously.
- Logs or model traces contain tokens or personal details.

## Residual risks / decisions
- Authentication provider, tenancy model, database and deployment are undecided.
- Retention, legal basis, data-subject workflows and incident obligations require formal review.
- Threat model must be updated after stack and deployment choices.
