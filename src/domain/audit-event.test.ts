import test from "node:test";
import assert from "node:assert/strict";
import { createAuditEvent } from "./audit-event.js";

const base = {
  eventId: "evt-1", occurredAt: "2026-11-06T12:00:00.000Z", tenantId: "tenant-1",
  actorId: "trainer-1", actorType: "trainer" as const, action: "student.read",
  targetType: "student", targetReference: "student-ref", outcome: "accepted" as const,
  correlationId: "corr-1", metadata: { resultCount: 1 },
};

test("creates immutable audit event with safe scalar metadata", () => {
  const event = createAuditEvent(base);
  assert.equal(event.metadata["resultCount"], 1);
  assert.throws(() => { (event.metadata as Record<string, unknown>)["resultCount"] = 2; });
});

test("rejects sensitive metadata keys and invalid timestamps", () => {
  assert.throws(() => createAuditEvent({ ...base, metadata: { accessToken: "secret" } }));
  assert.throws(() => createAuditEvent({ ...base, occurredAt: "invalid" }));
});

test("rejects unknown actor/outcome values and likely personal-data metadata", () => {
  assert.throws(() => createAuditEvent({ ...base, actorType: "admin" as never }));
  assert.throws(() => createAuditEvent({ ...base, outcome: "maybe" as never }));
  assert.throws(() => createAuditEvent({ ...base, metadata: { studentName: "Pessoa" } }));
  assert.throws(() => createAuditEvent({ ...base, metadata: { note: "x".repeat(161) } }));
});

test("rejects audit timestamps without timezone and impossible dates", () => {
  assert.throws(() => createAuditEvent({ ...base, occurredAt: "2026-11-06T12:00:00" }));
  assert.throws(() => createAuditEvent({ ...base, occurredAt: "2026-02-30T12:00:00.000Z" }));
});
