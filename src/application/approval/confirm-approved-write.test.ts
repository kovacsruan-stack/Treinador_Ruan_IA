import test from "node:test";
import assert from "node:assert/strict";
import { ConfirmApprovedWrite } from "./confirm-approved-write.js";
import type { ExternalWritePort, HumanApproval, WritePreview } from "./approval-contracts.js";

const preview: WritePreview = {
  proposalId: "proposal-1",
  operation: "notification.preview",
  targetLabel: "Grupo sintético",
  summary: "Mensagem de teste",
  fingerprint: "sha256:synthetic",
  expiresAt: "2099-01-01T00:00:00.000Z",
};
const approval: HumanApproval = {
  proposalId: preview.proposalId,
  fingerprint: preview.fingerprint,
  approvedBy: "trainer-test",
  approvedAt: "2026-11-06T12:00:00.000Z",
};
const uuid = "a2e8a5a1-4f2a-4b43-9b12-1f2e3d4c5b6a";

function createPort(
  confirm: ExternalWritePort["confirm"],
  reconcile: ExternalWritePort["reconcile"] = async () => "unknown",
): ExternalWritePort {
  return { preview: async () => preview, confirm, reconcile };
}

test("confirms only after exact approval and passes stable idempotency key", async () => {
  let receivedKey = "";
  const port = createPort(async (_preview, key) => {
    receivedKey = key;
    return { providerOperationId: "internal-test-ref", status: "succeeded" };
  });
  assert.equal(await new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: uuid }), "succeeded");
  assert.equal(receivedKey, uuid);
});

test("does not call provider without explicit approval", async () => {
  let called = false;
  const port = createPort(async () => {
    called = true;
    return { providerOperationId: "unused", status: "succeeded" };
  });
  await assert.rejects(() => new ConfirmApprovedWrite(port).execute({ preview, approval: null, idempotencyKey: uuid }));
  assert.equal(called, false);
});

test("reconciles uncertain provider response instead of blind retry", async () => {
  let confirmCalls = 0;
  let reconcileCalls = 0;
  const port = createPort(
    async () => { confirmCalls += 1; throw new Error("simulated timeout"); },
    async () => { reconcileCalls += 1; return "succeeded"; },
  );
  assert.equal(await new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: uuid }), "succeeded");
  assert.equal(confirmCalls, 1);
  assert.equal(reconcileCalls, 1);
});

test("returns outcome_unknown when provider state cannot be reconciled", async () => {
  const port = createPort(async () => { throw new Error("timeout"); });
  assert.equal(await new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: uuid }), "outcome_unknown");
});

test("reconciles an explicit outcome_unknown response before returning", async () => {
  let reconcileCalls = 0;
  const port = createPort(
    async () => ({ providerOperationId: "opaque-ref", status: "outcome_unknown" }),
    async () => { reconcileCalls += 1; return "succeeded"; },
  );
  assert.equal(await new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: uuid }), "succeeded");
  assert.equal(reconcileCalls, 1);
});

test("does not confirm with a malformed idempotency key", async () => {
  let called = false;
  const port = createPort(async () => {
    called = true;
    return { providerOperationId: "unused", status: "succeeded" };
  });
  await assert.rejects(() => new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: "not-a-uuid" }));
  assert.equal(called, false);
});

test("rejects approval timestamps that are in the future", async () => {
  let called = false;
  const port = createPort(async () => {
    called = true;
    return { providerOperationId: "unused", status: "succeeded" };
  });
  const futureApproval = { ...approval, approvedAt: "2099-01-01T00:00:00.000Z" };
  await assert.rejects(() => new ConfirmApprovedWrite(port).execute({
    preview, approval: futureApproval, idempotencyKey: uuid,
  }));
  assert.equal(called, false);
});

test("reconciles malformed provider success payload instead of trusting it", async () => {
  let reconcileCalls = 0;
  const port = createPort(
    async () => ({ providerOperationId: "", status: "succeeded" }),
    async () => { reconcileCalls += 1; return "unknown"; },
  );
  assert.equal(await new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: uuid }), "outcome_unknown");
  assert.equal(reconcileCalls, 1);
});

test("never treats an invalid runtime provider status as success", async () => {
  const port = createPort(
    async () => ({ providerOperationId: "opaque-ref", status: "unexpected" } as never),
    async () => "not_applied",
  );
  assert.equal(await new ConfirmApprovedWrite(port).execute({ preview, approval, idempotencyKey: uuid }), "outcome_unknown");
});
