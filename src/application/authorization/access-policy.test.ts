import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "../../domain/errors.js";
import { SingleOwnerAccessPolicy } from "./access-policy.js";

const policy = new SingleOwnerAccessPolicy({ ownerActorId: "ruan-owner" });
const owner = { workspaceId: "personal-workspace", actorId: "ruan-owner" };

test("allows the configured owner to perform every known application permission", () => {
  const permissions = [
    "student.read",
    "training.read",
    "training.propose",
    "training.approve",
    "evaluation.read",
    "evaluation.write",
    "notification.propose",
    "notification.approve",
    "audit.read",
    "settings.manage",
  ] as const;

  for (const permission of permissions) {
    assert.doesNotThrow(() => policy.assert(owner, permission));
  }
});

test("denies every principal other than the configured owner", () => {
  assert.throws(
    () => policy.assert({ ...owner, actorId: "another-user" }, "student.read"),
    (error: unknown) => error instanceof DomainError && error.code === "UNSUPPORTED_OPERATION",
  );
});

test("denies invalid workspace, actor and unknown permissions", () => {
  assert.throws(() => policy.assert({ ...owner, workspaceId: "" }, "student.read"));
  assert.throws(() => policy.assert({ ...owner, actorId: "" }, "student.read"));
  assert.throws(() => policy.assert(owner, "admin.root" as never));
});

test("requires an explicit configured owner identifier", () => {
  assert.throws(() => new SingleOwnerAccessPolicy({ ownerActorId: " " }));
});
