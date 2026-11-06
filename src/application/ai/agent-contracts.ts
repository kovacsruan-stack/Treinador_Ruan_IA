import type { AccessActor, Permission } from "../authorization/access-policy.js";

export type AgentIntent =
  | "student_context"
  | "training_guidance"
  | "finance_overview"
  | "operational_overview"
  | "communication_draft";

export interface IntentClassification {
  readonly intent: AgentIntent | null;
  readonly confidence: number;
  readonly clarificationQuestion?: string;
}

export interface IntentClassifier {
  classify(query: string): Promise<IntentClassification>;
}

export interface TrainerAgentRequest {
  readonly actor: AccessActor;
  readonly query: string;
}

export interface AgentExecutionContext {
  readonly workspaceId: string;
  readonly actorId: string;
  readonly intent: AgentIntent;
  readonly query: string;
}

export interface AgentEvidence {
  readonly reference: string;
  readonly source: "mfit_mcp" | "trainer_input" | "student_report" | "internal_record" | "derived";
  readonly observedAt: string;
  readonly completeness: "complete" | "partial" | "unknown";
  readonly description: string;
}

export interface AgentAnswer {
  readonly summary: string;
  readonly recommendations: readonly string[];
  readonly limitations: readonly string[];
  readonly evidence: readonly AgentEvidence[];
  readonly requiresHumanReview: boolean;
}

export interface AgentSpecialist {
  readonly intent: AgentIntent;
  readonly requiredPermission: Permission;
  execute(context: AgentExecutionContext): Promise<AgentAnswer>;
}

export type OrchestrationResult =
  | {
      readonly status: "clarification_required";
      readonly question: string;
    }
  | {
      readonly status: "answered";
      readonly intent: AgentIntent;
      readonly answer: AgentAnswer;
    };
