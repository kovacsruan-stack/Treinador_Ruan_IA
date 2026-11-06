import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "./errors.js";
import type { Confidence, DataSource } from "./provenance.js";

export type AuditActorType = "trainer" | "system" | "provider";
export type AuditOutcome = "accepted" | "rejected" | "succeeded" | "failed" | "outcome_unknown";
export interface AuditEvent {
  readonly eventId: string;
  readonly occurredAt: string;
  readonly tenantId: string;
  readonly actorId: string;
  readonly actorType: AuditActorType;
  readonly action: string;
  readonly targetType: string;
  readonly targetReference: string;
  readonly outcome: AuditOutcome;
  readonly correlationId: string;
  readonly source?: DataSource;
  readonly confidence?: Confidence;
  readonly metadata: Readonly<Record<string, string | number | boolean | null>>;
}

const forbiddenMetadataKey = /(token|secret|password|authorization|email|phone|cpf|birth|address|payload|body|name|student|health|medical)/i;
const actorTypes: readonly AuditActorType[] = ["trainer", "system", "provider"];
const outcomes: readonly AuditOutcome[] = ["accepted", "rejected", "succeeded", "failed", "outcome_unknown"];
const sources: readonly DataSource[] = ["mfit_mcp", "trainer_report", "student_report", "derived"];
const confidences: readonly Confidence[] = ["observed", "reported", "inferred", "recommended"];

/** Metadata is intentionally scalar and rejects keys likely to contain secrets or personal data. */
export function createAuditEvent(input: AuditEvent): AuditEvent {
  for (const [field, value] of Object.entries({
    eventId: input.eventId, tenantId: input.tenantId, actorId: input.actorId,
    action: input.action, targetType: input.targetType, targetReference: input.targetReference,
    correlationId: input.correlationId,
  })) assertNonEmptyString(value, field);

  if (!isValidUtcTimestamp(input.occurredAt)) throw new DomainError("VALIDATION_ERROR", "occurredAt must be a valid UTC ISO-8601 timestamp.");
  if (!actorTypes.includes(input.actorType) || !outcomes.includes(input.outcome)) {
    throw new DomainError("VALIDATION_ERROR", "Audit actorType or outcome is invalid.");
  }
  if (input.source !== undefined && !sources.includes(input.source)) throw new DomainError("VALIDATION_ERROR", "Audit source is invalid.");
  if (input.confidence !== undefined && !confidences.includes(input.confidence)) throw new DomainError("VALIDATION_ERROR", "Audit confidence is invalid.");

  const metadata = { ...input.metadata };
  for (const [key, value] of Object.entries(metadata)) {
    if (forbiddenMetadataKey.test(key)) throw new DomainError("VALIDATION_ERROR", `Sensitive audit metadata key is not allowed: ${key}.`);
    if (value !== null && !["string", "number", "boolean"].includes(typeof value)) {
      throw new DomainError("VALIDATION_ERROR", "Audit metadata values must be scalar.");
    }
    if (typeof value === "string" && value.length > 160) throw new DomainError("VALIDATION_ERROR", "Audit metadata strings must not exceed 160 characters.");
    if (typeof value === "number" && !Number.isFinite(value)) throw new DomainError("VALIDATION_ERROR", "Audit metadata numbers must be finite.");
  }
  return Object.freeze({ ...input, metadata: Object.freeze(metadata) });
}
