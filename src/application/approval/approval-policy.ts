import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { HumanApproval, WritePreview } from "./approval-contracts.js";

export function assertPreviewIsCurrent(preview: WritePreview, now = new Date()): void {
  assertNonEmptyString(preview.proposalId, "preview.proposalId");
  assertNonEmptyString(preview.operation, "preview.operation");
  assertNonEmptyString(preview.targetLabel, "preview.targetLabel");
  assertNonEmptyString(preview.fingerprint, "preview.fingerprint");
  assertNonEmptyString(preview.summary, "preview.summary");
  const expiresAt = Date.parse(preview.expiresAt);
  if (!Number.isFinite(now.getTime()) || !Number.isFinite(expiresAt) || expiresAt <= now.getTime()) {
    throw new DomainError("STALE_PREVIEW", "The preview is expired or has an invalid expiry timestamp.");
  }
}

export function assertApprovalMatches(
  preview: WritePreview,
  approval: HumanApproval | null,
  now = new Date(),
): asserts approval is HumanApproval {
  if (!approval) throw new DomainError("APPROVAL_REQUIRED", "Explicit human approval is required.");
  assertNonEmptyString(approval.proposalId, "approval.proposalId");
  assertNonEmptyString(approval.fingerprint, "approval.fingerprint");
  assertNonEmptyString(approval.approvedBy, "approval.approvedBy");
  if (approval.proposalId !== preview.proposalId || approval.fingerprint !== preview.fingerprint) {
    throw new DomainError("APPROVAL_MISMATCH", "Approval does not match the exact preview being confirmed.");
  }
  const approvedAt = Date.parse(approval.approvedAt);
  if (!Number.isFinite(approvedAt) || !Number.isFinite(now.getTime()) || approvedAt > now.getTime()) {
    throw new DomainError("VALIDATION_ERROR", "Approval timestamp is invalid or in the future.");
  }
}
