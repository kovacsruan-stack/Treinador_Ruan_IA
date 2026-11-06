import test from "node:test";
import assert from "node:assert/strict";
import { createAuditEvent } from "../../domain/audit-event.js";
import type { AuditEventRepository, TenantTransactionPort } from "../ports/persistence-ports.js";
import { AppendAuditEvent } from "./append-audit-event.js";

const event = createAuditEvent({
  eventId: "evt-synthetic-001",
  occurredAt: "2026-11-06T12:00:00.000Z",
  tenantId: "tenant-a",
  actorId: "trainer-synthetic",
  actorType: "trainer",
  action: "training.plan.previewed",
  targetType: "training_plan",
  targetReference: "plan-synthetic-001",
  outcome: "accepted",
  correlationId: "corr-synthetic-001",
  metadata: { itemCount: 3, sourceVersion: "v1" },
});

function setup() {
  const stored: string[] = [];
  const scopes: string[] = [];
  const repository: AuditEventRepository = {
    append: async (value) => { stored.push(value.eventId); },
    findByCorrelationId: async () => [],
  };
  const transaction: TenantTransactionPort = {
    execute: async (tenantId, work) => {
      scopes.push(tenantId);
      return work();
    },
  };
  return { stored, scopes, repository, transaction };
}

test("appends an event inside the matching tenant transaction", async () => {
  const state = setup();
  await new AppendAuditEvent(state.repository, state.transaction).execute({ tenantId: "tenant-a", event });
  assert.deepEqual(state.stored, ["evt-synthetic-001"]);
  assert.deepEqual(state.scopes, ["tenant-a"]);
});

test("rejects cross-tenant events before persistence", async () => {
  const state = setup();
  await assert.rejects(
    () => new AppendAuditEvent(state.repository, state.transaction).execute({ tenantId: "tenant-b", event }),
    /tenant does not match/,
  );
  assert.deepEqual(state.stored, []);
  assert.deepEqual(state.scopes, []);
});

test("does not expose update or delete operations on the audit repository contract", () => {
  const state = setup();
  assert.equal(typeof state.repository.append, "function");
  assert.equal("update" in state.repository, false);
  assert.equal("delete" in state.repository, false);
});

test("revalidates runtime audit input instead of trusting TypeScript types", async () => {
  const state = setup();
  const forged = {
    ...event,
    metadata: { accessToken: "must-not-be-persisted" },
  } as unknown as typeof event;
  await assert.rejects(
    () => new AppendAuditEvent(state.repository, state.transaction).execute({ tenantId: "tenant-a", event: forged }),
    /Sensitive audit metadata key/,
  );
  assert.deepEqual(state.stored, []);
});
