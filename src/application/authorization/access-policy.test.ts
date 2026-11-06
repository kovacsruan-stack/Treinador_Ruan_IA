import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "../../domain/errors.js";
import { assertPermission } from "./access-policy.js";

test("grants only permissions explicitly assigned to the actor role", () => {
  assert.doesNotThrow(() => assertPermission({ tenantId: "t1", actorId: "a1", role: "trainer" }, "training.approve"));
  assert.throws(
    () => assertPermission({ tenantId: "t1", actorId: "a2", role: "assistant" }, "training.approve"),
    (error: unknown) => error instanceof DomainError && error.code === "APPROVAL_REQUIRED",
  );
  assert.throws(() => assertPermission({ tenantId: "t1", actorId: "a3", role: "viewer" }, "settings.manage"));
});

test("denies unknown roles and invalid actor scope", () => {
  assert.throws(() => assertPermission({ tenantId: "t1", actorId: "a1", role: "root" as never }, "student.read"));
  assert.throws(() => assertPermission({ tenantId: "", actorId: "a1", role: "owner" }, "student.read"));
});
