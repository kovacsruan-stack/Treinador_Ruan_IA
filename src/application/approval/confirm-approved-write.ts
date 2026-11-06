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
    } catch (error) {
      // A timeout cannot prove that the provider did not apply the write.
      const reconciliation = await this.externalWritePort.reconcile(input.preview).catch(() => "unknown" as const);
      if (reconciliation === "succeeded") return "succeeded";
      if (reconciliation === "not_applied") {
        throw new DomainError("CONFIRMATION_NOT_APPLIED", "The provider confirms that the write was not applied. Create a fresh preview and request approval again.", { cause: error });
      }
      return "outcome_unknown";
    }

    if (result.status === "outcome_unknown") {
      const reconciliation = await this.externalWritePort.reconcile(input.preview).catch(() => "unknown" as const);
      return reconciliation === "succeeded" ? "succeeded" : "outcome_unknown";
    }
    return "succeeded";
  }
}
