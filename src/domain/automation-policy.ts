import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "./errors.js";

export type AutomationAction =
  | "prepare_internal_summary"
  | "create_follow_up_task"
  | "send_authorized_whatsapp"
  | "change_mfit_student_data"
  | "publish_training_plan"
  | "record_financial_entry"
  | "issue_refund";

export type AutomationRisk = "low" | "elevated" | "high";
export interface AutomationProposal {
  readonly id: string;
  readonly workspaceId: string;
  readonly action: AutomationAction;
  readonly risk: AutomationRisk;
  readonly summary: string;
  readonly idempotencyKey: string;
  readonly createdAt: string;
}
export interface AutomationDecision {
  readonly allowed: boolean;
  readonly requiresHumanApproval: boolean;
  readonly reason: string;
}

const approvalRequiredActions: readonly AutomationAction[] = [
  "change_mfit_student_data",
  "publish_training_plan",
  "record_financial_entry",
  "issue_refund",
];
const validActions: readonly AutomationAction[] = [
  "prepare_internal_summary", "create_follow_up_task", "send_authorized_whatsapp",
  ...approvalRequiredActions,
];

/** Classifies side effects. Low-risk automation is allowed only within a pre-authorized scope. */
export function evaluateAutomationProposal(proposal: AutomationProposal, preAuthorized: boolean): AutomationDecision {
  assertNonEmptyString(proposal.id, "proposal.id");
  assertNonEmptyString(proposal.workspaceId, "proposal.workspaceId");
  assertNonEmptyString(proposal.summary, "proposal.summary");
  assertNonEmptyString(proposal.idempotencyKey, "proposal.idempotencyKey");
  if (!validActions.includes(proposal.action)) throw new DomainError("UNSUPPORTED_OPERATION", "Automation action is not supported.");
  if (!isValidUtcTimestamp(proposal.createdAt)) throw new DomainError("VALIDATION_ERROR", "createdAt must be a valid UTC ISO-8601 timestamp.");
  if (!["low", "elevated", "high"].includes(proposal.risk)) throw new DomainError("VALIDATION_ERROR", "Invalid automation risk.");

  if (approvalRequiredActions.includes(proposal.action) || proposal.risk === "high") {
    return Object.freeze({ allowed: false, requiresHumanApproval: true, reason: "Ação com impacto relevante exige aprovação humana vinculada à proposta." });
  }
  if (!preAuthorized) {
    return Object.freeze({ allowed: false, requiresHumanApproval: true, reason: "A automação ainda não foi autorizada previamente para este escopo." });
  }
  if (proposal.risk === "elevated") {
    return Object.freeze({ allowed: false, requiresHumanApproval: true, reason: "Ação de risco elevado exige aprovação humana." });
  }
  return Object.freeze({ allowed: true, requiresHumanApproval: false, reason: "Ação de baixo risco dentro do escopo previamente autorizado." });
}
