import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "../../domain/errors.js";
import { StaticProviderCapabilityRegistry } from "./provider-capability-port.js";
import { assertProviderOperationSupported } from "./provider-capability-policy.js";

const registry = new StaticProviderCapabilityRegistry([
  { operation: "student.read", status: "supported", reason: "Validated read", requiresPreview: false, requiresHumanApproval: false },
  { operation: "workout.write", status: "unverified", reason: "Schema not validated", requiresPreview: true, requiresHumanApproval: true },
  { operation: "student.export", status: "unsupported", reason: "No bulk export capability", requiresPreview: false, requiresHumanApproval: false },
]);

test("allows only explicitly supported provider operations", () => {
  assert.doesNotThrow(() => assertProviderOperationSupported(registry, "student.read"));
  for (const operation of ["workout.write", "student.export", "unknown"]) {
    assert.throws(
      () => assertProviderOperationSupported(registry, operation),
      (error: unknown) => error instanceof DomainError && error.code === "UNSUPPORTED_OPERATION",
    );
  }
});
