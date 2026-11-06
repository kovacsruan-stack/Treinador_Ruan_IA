export type ProposalStatus =
  | "previewed"
  | "awaiting_approval"
  | "approved"
  | "confirming"
  | "succeeded"
  | "failed"
  | "outcome_unknown"
  | "cancelled";

export interface WritePreview {
  readonly proposalId: string;
  readonly operation: string;
  readonly targetLabel: string;
  readonly summary: string;
  readonly fingerprint: string;
  readonly expiresAt: string;
}

export interface HumanApproval {
  readonly proposalId: string;
  readonly fingerprint: string;
  readonly approvedBy: string;
  readonly approvedAt: string;
}

export interface ExternalWritePort {
  preview(command: unknown): Promise<WritePreview>;
  confirm(preview: WritePreview, idempotencyKey: string): Promise<{ readonly providerOperationId: string; readonly status: "succeeded" | "outcome_unknown" }>;
  reconcile(preview: WritePreview): Promise<"succeeded" | "not_applied" | "unknown">;
}
