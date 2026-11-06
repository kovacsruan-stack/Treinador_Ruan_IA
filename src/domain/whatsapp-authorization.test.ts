import test from "node:test";
import assert from "node:assert/strict";
import { authorizeAutomaticWhatsAppMessage } from "./whatsapp-authorization.js";
import type { AuthorizedMessage } from "./whatsapp-authorization.js";

const message = (overrides: Partial<AuthorizedMessage> = {}): AuthorizedMessage => ({
  workspaceId: "workspace-1", recipientReference: "recipient-1", templateId: "training-reminder-v1", purpose: "training_reminders",
  content: "Lembrete de treino", approvedTemplates: [{ templateId: "training-reminder-v1", exactContent: "Lembrete de treino" }],
  consent: { workspaceId: "workspace-1", recipientReference: "recipient-1", granted: true,
    purpose: "training_reminders", grantedAt: "2026-11-01T12:00:00.000Z" },
  dailyMessagesAlreadySent: 0, dailyLimit: 3, ...overrides,
});

test("allows automatic send only when consent, purpose, template and quota match", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message(), new Date("2026-11-06T12:00:00.000Z")).allowed, true);
});

test("blocks revoked consent, purpose mismatch and unapproved templates", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ consent: { ...message().consent, revokedAt: "2026-11-05T00:00:00.000Z" } })).allowed, false);
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ purpose: "billing" })).allowed, false);
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ templateId: "free-text" })).allowed, false);
});

test("blocks sending after daily quota", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ dailyMessagesAlreadySent: 3 })).allowed, false);
});

test("rejects invalid quota values", () => {
  assert.throws(() => authorizeAutomaticWhatsAppMessage(message({ dailyLimit: 0 })), /Daily message counters/);
});

test("blocks consent from another workspace and parses timezone-aware timestamps", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ consent: { ...message().consent, workspaceId: "other-workspace" } })).allowed, false);
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ consent: { ...message().consent, grantedAt: "2026-11-06T15:00:00-03:00" } }), new Date("2026-11-06T17:00:00.000Z")).allowed, true);
});

test("blocks content that differs from the exact approved template", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ content: "Mensagem livre não autorizada" })).allowed, false);
});

test("fails closed for duplicate template identifiers", () => {
  const base = message();
  assert.equal(authorizeAutomaticWhatsAppMessage(message({
    approvedTemplates: [...base.approvedTemplates, { templateId: "training-reminder-v1", exactContent: "Outro conteúdo" }],
  }), new Date("2026-11-06T12:00:00.000Z")).allowed, false);
});

test("rejects malformed revocation timestamps", () => {
  const base = message();
  assert.throws(() => authorizeAutomaticWhatsAppMessage(message({
    consent: { ...base.consent, revokedAt: "not-a-date" },
  })), /revokedAt must be a valid timestamp/);
});
