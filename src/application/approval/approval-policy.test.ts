import test from "node:test";
import assert from "node:assert/strict";
import { assertApprovalMatches, assertPreviewIsCurrent } from "./approval-policy.js";
import type { HumanApproval, WritePreview } from "./approval-contracts.js";

const preview: WritePreview = {
  proposalId: "proposal-1",
  operation: "workout.preview",
  targetLabel: "Aluno de teste",
  summary: "Alteração sintética",
  fingerprint: "sha256:synthetic-fingerprint",
  expiresAt: "2099-01-01T00:00:00.000Z",
};

test("requires approval bound to the exact proposal and fingerprint", () => {
  const approval: HumanApproval = {
    proposalId: "proposal-1",
    fingerprint: "sha256:synthetic-fingerprint",
    approvedBy: "trainer-test",
    approvedAt: "2026-11-06T12:00:00.000Z",
  };
  assert.doesNotThrow(() => assertApprovalMatches(preview, approval));
  assert.throws(() => assertApprovalMatches(preview, { ...approval, fingerprint: "different" }));
  assert.throws(() => assertApprovalMatches(preview, null));
});

test("rejects expired previews", () => {
  assert.throws(() => assertPreviewIsCurrent({ ...preview, expiresAt: "2000-01-01T00:00:00.000Z" }));
});

test("rejects preview and approval timestamps without canonical UTC timezone", () => {
  const approval: HumanApproval = {
    proposalId: "proposal-1",
    fingerprint: "sha256:synthetic-fingerprint",
    approvedBy: "trainer-test",
    approvedAt: "2026-11-06T12:00:00.000Z",
  };
  assert.throws(() => assertPreviewIsCurrent({
    ...preview,
    expiresAt: "2099-01-01T00:00:00-03:00",
  }));
  assert.throws(() => assertApprovalMatches(preview, {
    ...approval,
    approvedAt: "2026-11-06T12:00:00",
  }));
});

test("rejects impossible approval calendar dates", () => {
  const approval: HumanApproval = {
    proposalId: "proposal-1",
    fingerprint: "sha256:synthetic-fingerprint",
    approvedBy: "trainer-test",
    approvedAt: "2026-02-30T12:00:00.000Z",
  };
  assert.throws(() => assertApprovalMatches(preview, approval));
});
