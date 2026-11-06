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

test("blocks consent from another workspace", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ consent: { ...message().consent, workspaceId: "other-workspace" } })).allowed, false);
});

test("blocks content that differs from the exact approved template", () => {
  assert.equal(authorizeAutomaticWhatsAppMessage(message({ content: "Mensagem livre não autorizada" })).allowed, false);
});

test("rejects duplicate template identifiers", () => {
  const base = message();
  assert.throws(() => authorizeAutomaticWhatsAppMessage(message({
    approvedTemplates: [...base.approvedTemplates, { templateId: "training-reminder-v1", exactContent: "Outro conteúdo" }],
  }), new Date("2026-11-06T12:00:00.000Z")), /Duplicate approved WhatsApp template/);
});

test("rejects malformed revocation timestamps", () => {
  const base = message();
  assert.throws(() => authorizeAutomaticWhatsAppMessage(message({
    consent: { ...base.consent, revokedAt: "not-a-date" },
  })), /revokedAt must be a valid UTC/);
});

test("rejects timestamps without an explicit UTC timezone", () => {
  const base = message();
  assert.throws(() => authorizeAutomaticWhatsAppMessage(message({
    consent: { ...base.consent, grantedAt: "2026-11-01T12:00:00" },
  })), /valid UTC ISO-8601/);
});

test("rejects impossible consent calendar dates", () => {
  const base = message();
  assert.throws(() => authorizeAutomaticWhatsAppMessage(message({
    consent: { ...base.consent, grantedAt: "2026-02-30T12:00:00.000Z" },
  })), /valid UTC ISO-8601/);
});

test("rejects invalid Date objects and non-boolean consent flags", () => {
  assert.throws(
    () => authorizeAutomaticWhatsAppMessage(message(), new Date(Number.NaN)),
    /Current time must be a valid Date/,
  );
  const base = message();
  assert.throws(
    () => authorizeAutomaticWhatsAppMessage(message({
      consent: { ...base.consent, granted: "yes" as unknown as boolean },
    })),
    /Consent granted flag must be boolean/,
  );
});

test("rejects a revocation timestamp earlier than consent grant", () => {
  const base = message();
  assert.throws(
    () => authorizeAutomaticWhatsAppMessage(message({
      consent: { ...base.consent, revokedAt: "2026-10-31T12:00:00.000Z" },
    })),
    /revokedAt cannot precede grantedAt/,
  );
});
