import { DomainError } from "../../domain/errors.js";
import { assertApprovalMatches, assertPreviewIsCurrent } from "./approval-policy.js";
import type { ExternalWritePort, HumanApproval, WritePreview } from "./approval-contracts.js";

export interface ConfirmApprovedWriteInput {
  readonly preview: WritePreview;
  readonly approval: HumanApproval | null;
}

export class ConfirmApprovedWrite {
  public constructor(private readonly externalWritePort: ExternalWritePort) {}

  public async execute(input: ConfirmApprovedWriteInput): Promise<"succeeded" | "outcome_unknown"> {
    assertPreviewIsCurrent(input.preview);
    assertApprovalMatches(input.preview, input.approval);

    try {
      const result = await this.externalWritePort.confirm(input.preview);
      return result.status;
    } catch (error) {
      // A timeout or transport error cannot prove that the provider did not apply the write.
      const reconciliation = await this.externalWritePort.reconcile(input.preview).catch(() => "unknown" as const);
      if (reconciliation === "succeeded") return "succeeded";
      if (reconciliation === "not_applied") {
        throw new DomainError("OUTCOME_UNKNOWN", "The write was not confirmed; a new preview and approval are required.", { cause: error });
      }
      return "outcome_unknown";
    }
  }
}
