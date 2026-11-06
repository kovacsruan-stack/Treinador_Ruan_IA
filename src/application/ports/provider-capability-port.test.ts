import test from "node:test";
import assert from "node:assert/strict";
import { StaticProviderCapabilityRegistry } from "./provider-capability-port.js";

test("keeps unverified operations distinct from supported operations", () => {
  const registry = new StaticProviderCapabilityRegistry([
    { operation: "student.read", status: "supported", reason: "Read-only capability validated", requiresPreview: false, requiresHumanApproval: false },
    { operation: "workout.write", status: "unverified", reason: "Exact provider schema not validated", requiresPreview: true, requiresHumanApproval: true },
  ]);
  assert.equal(registry.get("workout.write")?.status, "unverified");
  assert.equal(registry.get("unknown"), null);
  assert.equal(registry.list().length, 2);
});

test("rejects duplicate operation names", () => {
  assert.throws(() => new StaticProviderCapabilityRegistry([
    { operation: "x", status: "unsupported", reason: "n/a", requiresPreview: false, requiresHumanApproval: false },
    { operation: "x", status: "supported", reason: "duplicate", requiresPreview: false, requiresHumanApproval: false },
  ]));
});
