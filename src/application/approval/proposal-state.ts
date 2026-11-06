import { DomainError } from "../../domain/errors.js";
import type { ProposalStatus } from "./approval-contracts.js";

const transitions: Readonly<Record<ProposalStatus, readonly ProposalStatus[]>> = {
  previewed: ["awaiting_approval", "cancelled"],
  awaiting_approval: ["approved", "cancelled"],
  approved: ["confirming", "cancelled"],
  confirming: ["succeeded", "failed", "outcome_unknown"],
  succeeded: [],
  failed: [],
  outcome_unknown: [],
  cancelled: [],
};

export function transitionProposal(
  current: ProposalStatus,
  next: ProposalStatus,
): ProposalStatus {
  if (!transitions[current].includes(next)) {
    throw new DomainError("VALIDATION_ERROR", `Invalid proposal transition: ${current} -> ${next}.`);
  }
  return next;
}

export function allowedProposalTransitions(current: ProposalStatus): readonly ProposalStatus[] {
  return transitions[current];
}
