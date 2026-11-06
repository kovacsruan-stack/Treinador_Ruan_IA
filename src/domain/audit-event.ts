import { DomainError, assertNonEmptyString } from "./errors.js";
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

const forbiddenMetadataKey = /(token|secret|password|authorization|email|phone|cpf|birth|address|payload|body)/i;

/** Audit metadata is intentionally scalar and rejects likely secrets/PII keys. */
export function createAuditEvent(input: AuditEvent): AuditEvent {
  for (const [field, value] of Object.entries({
    eventId: input.eventId,
    tenantId: input.tenantId,
    actorId: input.actorId,
    action: input.action,
    targetType: input.targetType,
    targetReference: input.targetReference,
    correlationId: input.correlationId,
  })) assertNonEmptyString(value, field);

  if (!Number.isFinite(Date.parse(input.occurredAt))) {
    throw new DomainError("VALIDATION_ERROR", "occurredAt must be a valid timestamp.");
  }
  for (const key of Object.keys(input.metadata)) {
    if (forbiddenMetadataKey.test(key)) {
      throw new DomainError("VALIDATION_ERROR", `Sensitive audit metadata key is not allowed: ${key}.`);
    }
  }
  return Object.freeze({ ...input, metadata: Object.freeze({ ...input.metadata }) });
}
