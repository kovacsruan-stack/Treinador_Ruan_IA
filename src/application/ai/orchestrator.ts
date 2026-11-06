import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";
import { SingleOwnerAccessPolicy } from "../authorization/access-policy.js";
import type { AgentAnswer, AgentEvidence, AgentIntent, IntentClassifier, OrchestrationResult, TrainerAgentRequest } from "./agent-contracts.js";
import { AgentRegistry } from "./agent-registry.js";

const MINIMUM_CLASSIFICATION_CONFIDENCE = 0.7;
const MAX_QUERY_LENGTH = 4_000;
const MAX_ANSWER_LENGTH = 8_000;
const MAX_LIST_ITEMS = 20;

const validIntents: readonly AgentIntent[] = [
  "student_context", "training_guidance", "finance_overview",
  "operational_overview", "communication_draft",
];

function validateEvidence(evidence: readonly AgentEvidence[]): void {
  if (!Array.isArray(evidence) || evidence.length > MAX_LIST_ITEMS) {
    throw new DomainError("VALIDATION_ERROR", "Agent evidence must contain at most 20 records.");
  }
  for (const item of evidence) {
    assertNonEmptyString(item.reference, "evidence.reference");
    assertNonEmptyString(item.description, "evidence.description");
    if (item.description.length > 500 || !isValidUtcTimestamp(item.observedAt) ||
        !["mfit_mcp", "trainer_input", "student_report", "internal_record", "derived"].includes(item.source) ||
        !["complete", "partial", "unknown"].includes(item.completeness)) {
      throw new DomainError("VALIDATION_ERROR", "Agent evidence contains invalid provenance.");
    }
  }
}

function validateAnswer(answer: AgentAnswer): AgentAnswer {
  if (!answer || typeof answer !== "object") {
    throw new DomainError("VALIDATION_ERROR", "Specialist returned an invalid answer.");
  }
  assertNonEmptyString(answer.summary, "answer.summary");
  if (answer.summary.length > MAX_ANSWER_LENGTH ||
      !Array.isArray(answer.recommendations) || answer.recommendations.length > MAX_LIST_ITEMS ||
      !Array.isArray(answer.limitations) || answer.limitations.length > MAX_LIST_ITEMS ||
      typeof answer.requiresHumanReview !== "boolean") {
    throw new DomainError("VALIDATION_ERROR", "Specialist answer exceeded its contract.");
  }
  for (const item of [...answer.recommendations, ...answer.limitations]) {
    assertNonEmptyString(item, "answer item");
    if (item.length > 1_000) throw new DomainError("VALIDATION_ERROR", "Specialist answer item is too long.");
  }
  validateEvidence(answer.evidence);
  return Object.freeze({
    summary: answer.summary,
    recommendations: Object.freeze([...answer.recommendations]),
    limitations: Object.freeze([...answer.limitations]),
    evidence: Object.freeze(answer.evidence.map((item) => Object.freeze({ ...item }))),
    // The model cannot disable trainer review; this policy is owned by the application layer.
    requiresHumanReview: true,
  });
}

/**
 * Deterministic application boundary around model-based classification and specialist modules.
 * It never executes external writes; specialists can only return bounded advice and evidence.
 */
export class TrainerRuanOrchestrator {
  public constructor(
    private readonly classifier: IntentClassifier,
    private readonly registry: AgentRegistry,
    private readonly accessPolicy: SingleOwnerAccessPolicy,
  ) {}

  public async execute(request: TrainerAgentRequest): Promise<OrchestrationResult> {
    assertNonEmptyString(request.actor?.workspaceId, "actor.workspaceId");
    assertNonEmptyString(request.actor?.actorId, "actor.actorId");
    assertNonEmptyString(request.query, "query");
    const query = request.query.trim();
    assertNonEmptyString(query, "query");
    if (query.length > MAX_QUERY_LENGTH) {
      throw new DomainError("VALIDATION_ERROR", `query must not exceed ${MAX_QUERY_LENGTH} characters.`);
    }

    const classification = await this.classifier.classify(query);
    if (!classification || typeof classification !== "object" ||
        typeof classification.confidence !== "number" ||
        !Number.isFinite(classification.confidence) ||
        classification.confidence < 0 || classification.confidence > 1) {
      throw new DomainError("VALIDATION_ERROR", "Intent classifier returned an invalid classification.");
    }
    if (classification.intent === null ||
        !validIntents.includes(classification.intent) ||
        classification.confidence < MINIMUM_CLASSIFICATION_CONFIDENCE) {
      const question = typeof classification.clarificationQuestion === "string"
        ? classification.clarificationQuestion.trim()
        : "";
      return Object.freeze({
        status: "clarification_required",
        question: question && question.length <= 500
          ? question
          : "Você quer consultar um aluno, analisar um treino, verificar o financeiro, revisar a operação ou preparar uma comunicação?",
      });
    }

    const specialist = this.registry.get(classification.intent);
    this.accessPolicy.assert(request.actor, specialist.requiredPermission);
    const rawAnswer = await specialist.execute(Object.freeze({
      workspaceId: request.actor.workspaceId,
      actorId: request.actor.actorId,
      intent: classification.intent,
      query,
    }));
    const answer = validateAnswer(rawAnswer);
    return Object.freeze({ status: "answered", intent: classification.intent, answer });
  }
}
