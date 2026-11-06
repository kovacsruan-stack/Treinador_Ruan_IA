# Internal Contracts — Treinador Ruan IA

## 1. Purpose

Define the stable internal boundary between application/domain code and the MFIT MCP adapter. These are domain-level contracts, not claims about the MFIT provider's exact JSON schema.

## 2. Design rules

- Domain services must not depend on raw MCP payloads.
- Provider identifiers remain inside the adapter and are never presented as trainer-facing fields.
- Every read result carries source, retrieval time, scope and completeness.
- Unknown provider fields are preserved only in a controlled adapter boundary when needed for forward compatibility; they must not silently affect domain decisions.
- Writes are represented as proposals until the provider confirms execution.
- The AI model cannot directly construct or submit a confirmation request.

## 3. Core types (language-neutral)

### Source metadata
```ts
type DataSource = "mfit_mcp" | "trainer_input" | "student_report" | "derived";
type EvidenceKind = "observed" | "reported" | "inferred" | "recommended" | "executed" | "unknown";
type Confidence = "high" | "moderate" | "low" | "indeterminate";

interface SourceMetadata {
  source: DataSource;
  retrievedAt: string; // ISO-8601 timestamp
  period?: { from: string; to: string };
  completeness: "complete" | "partial" | "unknown";
  evidenceKind: EvidenceKind;
}
```

### Student reference
```ts
interface StudentReference {
  provider: "mfit";
  providerReference: string; // private adapter-only value
  displayName: string;
}
```

The provider reference must be redacted from UI, prompts, logs and trainer-facing reports.

### Read result
```ts
interface ReadResult<T> {
  data: T;
  source: SourceMetadata;
  warnings: string[];
}
```

### Pagination
```ts
interface PageResult<T> {
  items: T[];
  completeness: "complete" | "partial";
  nextPageAvailable: boolean;
  snapshotConsistency: "atomic" | "live_per_page" | "unknown";
}
```

Do not expose provider cursors to the user. For workout structural edits, require a complete read and provider-supported mutation version/edit tokens; never synthesize these values.

### Proposal and approval
```ts
type ProposalStatus =
  | "draft"
  | "previewed"
  | "awaiting_approval"
  | "approved"
  | "confirming"
  | "succeeded"
  | "failed"
  | "outcome_unknown"
  | "cancelled"
  | "requires_repreview"
  | "requires_clarification"
  | "manual_action_required";

interface OperationProposal {
  proposalId: string;
  operation: string;
  targetLabel: string;
  impactSummary: string;
  previewedAt: string;
  status: ProposalStatus;
  approvalRequired: true;
}
```

Provider confirmation tokens and internal references must be held server-side, encrypted where persisted, scoped to the proposal and never exposed to the model/UI.

## 4. Adapter boundary

Conceptual interfaces:

```ts
interface MfitAdapter {
  searchStudent(input: StudentSearchInput): Promise<ReadResult<StudentSearchResult>>;
  getStudent(input: StudentReadInput): Promise<ReadResult<StudentProfile>>;
  getCoachingOverview(input: CoachingOverviewInput): Promise<ReadResult<CoachingOverview>>;
  listWorkouts(input: WorkoutListInput): Promise<ReadResult<WorkoutSummary[]>>;
  getWorkout(input: WorkoutReadInput): Promise<PageResult<WorkoutRecord>>;
  listEvaluations(input: EvaluationListInput): Promise<PageResult<EvaluationSummary>>;
  preview(input: PreviewCommand): Promise<OperationProposal>;
  confirm(input: ApprovedProposalReference): Promise<OperationResult>;
  cancelSend(input: CancelSendInput): Promise<OperationResult>;
}
```

These names are internal illustrative contracts. Exact DTO fields must be finalized only after authoritative MFIT schemas and runtime behavior are validated.

## 5. Error model

Normalize provider failures into:
- `validation_error`
- `not_found`
- `ambiguous_selection`
- `needs_clarification`
- `needs_repreview`
- `manual_action_required`
- `rate_limited`
- `permission_denied`
- `provider_unavailable`
- `timeout`
- `outcome_unknown`
- `unsupported_operation`
- `unknown_provider_error`

Do not collapse manual action, ambiguity or stale preview into provider outage. Preserve sanitized provider code and correlation metadata where available.

## 6. Write invariants

1. A proposal is immutable after preview.
2. Approval is bound to the exact proposal content and target.
3. Any change requires a new preview and approval.
4. Confirmation is server-side only.
5. Every confirmation uses idempotency where supported.
6. Unknown outcome triggers reconciliation before retry.
7. A success state requires provider confirmation.
8. Cancellation is allowed only for supported queued sends before processing.

## 7. Data quality invariants

- Missing data is not zero.
- Missing MFIT activity is not proof of no real-world activity.
- Partial pages cannot be represented as complete datasets.
- Conflicting endpoints remain conflicting until reconciled.
- Dates retain timezone and source semantics.
- Units must be explicit; never infer unknown units.
- Derived values must record formula, inputs and timestamp.

## 8. Open decisions

- Concrete language and schema library.
- Whether internal IDs use UUID/ULID.
- Storage schema and encryption approach.
- Exact adapter method DTOs after schema validation.
- Retention period for proposals and audit records.
