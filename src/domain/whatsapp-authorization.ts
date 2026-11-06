import { DomainError, assertNonEmptyString } from "./errors.js";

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
  for (const template of message.approvedTemplates) {
    assertNonEmptyString(template.templateId, "approvedTemplate.templateId");
    assertNonEmptyString(template.exactContent, "approvedTemplate.exactContent");
  }
  if (!Number.isSafeInteger(message.dailyMessagesAlreadySent) || message.dailyMessagesAlreadySent < 0 ||
      !Number.isSafeInteger(message.dailyLimit) || message.dailyLimit < 1) {
    throw new DomainError("VALIDATION_ERROR", "Daily message counters and limits must be valid non-negative integers.");
  }

  const grantedAt = Date.parse(message.consent.grantedAt);
  if (!Number.isFinite(grantedAt) || !Number.isFinite(now.getTime())) {
    throw new DomainError("VALIDATION_ERROR", "Consent and current timestamps must be valid.");
  }
  if (message.consent.revokedAt !== undefined && !Number.isFinite(Date.parse(message.consent.revokedAt))) {
    throw new DomainError("VALIDATION_ERROR", "revokedAt must be a valid timestamp when provided.");
  }

  const consent = message.consent;
  if (consent.workspaceId !== message.workspaceId || consent.granted !== true ||
      consent.revokedAt !== undefined || consent.recipientReference !== message.recipientReference) {
    return Object.freeze({ allowed: false, reason: "Não existe consentimento ativo e correspondente ao workspace e destinatário." });
  }
  if (grantedAt > now.getTime()) {
    return Object.freeze({ allowed: false, reason: "O consentimento está registrado no futuro." });
  }
  if (consent.purpose !== message.purpose) {
    return Object.freeze({ allowed: false, reason: "A finalidade da mensagem não corresponde ao consentimento." });
  }

  const matchingTemplates = message.approvedTemplates.filter((template) => template.templateId === message.templateId);
  if (matchingTemplates.length !== 1 || matchingTemplates[0]?.exactContent !== message.content) {
    return Object.freeze({ allowed: false, reason: "O conteúdo não corresponde exatamente a um único modelo previamente autorizado." });
  }
  if (message.dailyMessagesAlreadySent >= message.dailyLimit) {
    return Object.freeze({ allowed: false, reason: "O limite diário de mensagens foi atingido." });
  }
  return Object.freeze({ allowed: true, reason: "Consentimento, finalidade, modelo exato e limite validados." });
}
