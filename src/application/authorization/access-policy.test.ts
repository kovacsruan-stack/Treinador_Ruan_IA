import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "../../domain/errors.js";
import { SingleOwnerAccessPolicy } from "./access-policy.js";

const policy = new SingleOwnerAccessPolicy({ ownerActorId: "ruan-owner", workspaceId: "personal-workspace" });
const owner = { workspaceId: "personal-workspace", actorId: "ruan-owner" };

test("allows the configured owner in the configured workspace", () => {
  const permissions = [
    "student.read", "training.read", "training.propose", "training.approve",
    "evaluation.read", "evaluation.write", "notification.propose",
    "notification.approve", "audit.read", "finance.read", "operations.read",
    "communication.propose", "settings.manage",
  ] as const;
  for (const permission of permissions) assert.doesNotThrow(() => policy.assert(owner, permission));
});

test("denies every principal other than the configured owner", () => {
  assert.throws(
    () => policy.assert({ ...owner, actorId: "another-user" }, "student.read"),
    (error: unknown) => error instanceof DomainError && error.code === "UNSUPPORTED_OPERATION",
  );
});

test("denies a different workspace even when the actor is the owner", () => {
  assert.throws(() => policy.assert({ ...owner, workspaceId: "attacker-workspace" }, "student.read"));
});

test("denies invalid actor, workspace and unknown permissions", () => {
  assert.throws(() => policy.assert({ ...owner, workspaceId: "" }, "student.read"));
  assert.throws(() => policy.assert({ ...owner, actorId: "" }, "student.read"));
  assert.throws(() => policy.assert(owner, "admin.root" as never));
});

test("requires explicit owner and workspace identifiers", () => {
  assert.throws(() => new SingleOwnerAccessPolicy({ ownerActorId: " ", workspaceId: "personal-workspace" }));
  assert.throws(() => new SingleOwnerAccessPolicy({ ownerActorId: "ruan-owner", workspaceId: " " }));
});
