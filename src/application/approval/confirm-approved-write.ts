import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { assertApprovalMatches, assertPreviewIsCurrent } from "./approval-policy.js";
import type { ExternalWritePort, HumanApproval, WritePreview } from "./approval-contracts.js";

export interface ConfirmApprovedWriteInput {
  readonly preview: WritePreview;
  readonly approval: HumanApproval | null;
  /** Stable UUID persisted with the proposal and reused for any permitted retry. */
  readonly idempotencyKey: string;
}

export class ConfirmApprovedWrite {
  public constructor(private readonly externalWritePort: ExternalWritePort) {}

  public async execute(input: ConfirmApprovedWriteInput): Promise<"succeeded" | "outcome_unknown"> {
    const now = new Date();
    assertPreviewIsCurrent(input.preview, now);
    assertApprovalMatches(input.preview, input.approval, now);
    assertNonEmptyString(input.idempotencyKey, "idempotencyKey");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.idempotencyKey)) {
      throw new DomainError("VALIDATION_ERROR", "idempotencyKey must be a UUID.");
    }

    let result: Awaited<ReturnType<ExternalWritePort["confirm"]>>;
    try {
      result = await this.externalWritePort.confirm(input.preview, input.idempotencyKey);
    } catch {
      return this.reconcileUnknownOutcome(input.preview);
    }

    // Provider payloads are untrusted at runtime even when the TypeScript port is typed.
    if (!result || typeof result !== "object" ||
        (result.status !== "succeeded" && result.status !== "outcome_unknown")) {
      return this.reconcileUnknownOutcome(input.preview);
    }
    if (result.status === "outcome_unknown") {
      return this.reconcileUnknownOutcome(input.preview);
    }
    if (typeof result.providerOperationId !== "string" || result.providerOperationId.trim().length === 0) {
      return this.reconcileUnknownOutcome(input.preview);
    }
    return "succeeded";
  }

  private async reconcileUnknownOutcome(preview: WritePreview): Promise<"succeeded" | "outcome_unknown"> {
    const reconciliation = await this.externalWritePort.reconcile(preview).catch(() => "unknown" as const);
    // A not-applied result does not authorize a blind retry; a fresh preview is required.
    return reconciliation === "succeeded" ? "succeeded" : "outcome_unknown";
  }
}
