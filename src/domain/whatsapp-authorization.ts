import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "./errors.js";

export interface WhatsAppConsent {
  readonly workspaceId: string;
  readonly recipientReference: string;
  readonly granted: boolean;
  readonly purpose: "operational_updates" | "training_reminders" | "billing";
  readonly grantedAt: string;
  readonly revokedAt?: string;
}
export interface ApprovedWhatsAppTemplate {
  readonly templateId: string;
  readonly exactContent: string;
}
export interface AuthorizedMessage {
  readonly workspaceId: string;
  readonly recipientReference: string;
  readonly templateId: string;
  readonly purpose: WhatsAppConsent["purpose"];
  readonly content: string;
  readonly approvedTemplates: readonly ApprovedWhatsAppTemplate[];
  readonly consent: WhatsAppConsent;
  readonly dailyMessagesAlreadySent: number;
  readonly dailyLimit: number;
}
export interface MessageAuthorizationDecision {
  readonly allowed: boolean;
  readonly reason: string;
}

const validPurposes: readonly WhatsAppConsent["purpose"][] = [
  "operational_updates",
  "training_reminders",
  "billing",
];

/** Exact approved content is required until a separately reviewed variable-template renderer exists. */
export function authorizeAutomaticWhatsAppMessage(
  message: AuthorizedMessage,
  now = new Date(),
): MessageAuthorizationDecision {
  assertNonEmptyString(message.workspaceId, "workspaceId");
  assertNonEmptyString(message.recipientReference, "recipientReference");
  assertNonEmptyString(message.templateId, "templateId");
  assertNonEmptyString(message.content, "content");
  assertNonEmptyString(message.consent.workspaceId, "consent.workspaceId");
  assertNonEmptyString(message.consent.recipientReference, "consent.recipientReference");

  if (!validPurposes.includes(message.purpose) || !validPurposes.includes(message.consent.purpose)) {
    throw new DomainError("VALIDATION_ERROR", "WhatsApp message purpose is invalid.");
  }
  if (!Array.isArray(message.approvedTemplates)) {
    throw new DomainError("VALIDATION_ERROR", "approvedTemplates must be an array.");
  }
  const templateIds = new Set<string>();
  for (const template of message.approvedTemplates) {
    assertNonEmptyString(template.templateId, "approvedTemplate.templateId");
    assertNonEmptyString(template.exactContent, "approvedTemplate.exactContent");
    if (templateIds.has(template.templateId)) {
      throw new DomainError("VALIDATION_ERROR", "Duplicate approved WhatsApp template identifiers are not allowed.");
    }
    templateIds.add(template.templateId);
  }
  if (!Number.isSafeInteger(message.dailyMessagesAlreadySent) || message.dailyMessagesAlreadySent < 0 ||
      !Number.isSafeInteger(message.dailyLimit) || message.dailyLimit < 1) {
    throw new DomainError("VALIDATION_ERROR", "Daily message counters and limits must be valid non-negative integers.");
  }

  if (typeof message.consent.granted !== "boolean") {
    throw new DomainError("VALIDATION_ERROR", "Consent granted flag must be boolean.");
  }
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
    throw new DomainError("VALIDATION_ERROR", "Current time must be a valid Date.");
  }
  if (!isValidUtcTimestamp(message.consent.grantedAt) || !isValidUtcTimestamp(now.toISOString())) {
    throw new DomainError("VALIDATION_ERROR", "Consent and current timestamps must be valid UTC ISO-8601 timestamps.");
  }
  if (message.consent.revokedAt !== undefined) {
    if (!isValidUtcTimestamp(message.consent.revokedAt)) {
      throw new DomainError("VALIDATION_ERROR", "revokedAt must be a valid UTC ISO-8601 timestamp.");
    }
    if (Date.parse(message.consent.revokedAt) < Date.parse(message.consent.grantedAt)) {
      throw new DomainError("VALIDATION_ERROR", "revokedAt cannot precede grantedAt.");
    }
  }

  const consent = message.consent;
  if (consent.workspaceId !== message.workspaceId || consent.granted !== true ||
      consent.revokedAt !== undefined || consent.recipientReference !== message.recipientReference) {
    return Object.freeze({ allowed: false, reason: "Não existe consentimento ativo e correspondente ao workspace e destinatário." });
  }
  if (Date.parse(consent.grantedAt) > now.getTime()) {
    return Object.freeze({ allowed: false, reason: "O consentimento está registrado no futuro." });
  }
  if (consent.purpose !== message.purpose) {
    return Object.freeze({ allowed: false, reason: "A finalidade da mensagem não corresponde ao consentimento." });
  }

  const matchingTemplate = message.approvedTemplates.find((template) => template.templateId === message.templateId);
  if (!matchingTemplate || matchingTemplate.exactContent !== message.content) {
    return Object.freeze({ allowed: false, reason: "O conteúdo não corresponde exatamente a um único modelo previamente autorizado." });
  }
  if (message.dailyMessagesAlreadySent >= message.dailyLimit) {
    return Object.freeze({ allowed: false, reason: "O limite diário de mensagens foi atingido." });
  }
  return Object.freeze({ allowed: true, reason: "Consentimento, finalidade, modelo exato e limite validados." });
}
