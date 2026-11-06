import test from "node:test";
import assert from "node:assert/strict";
import { loadAppConfig } from "./app-config.js";

test("loads immutable single-owner configuration with safe defaults", () => {
  const config = loadAppConfig({
    NODE_ENV: "test",
    OWNER_ACTOR_ID: "owner-1",
    WORKSPACE_ID: "workspace-1",
  });
  assert.deepEqual(config, {
    environment: "test",
    ownerActorId: "owner-1",
    workspaceId: "workspace-1",
    sessionTtlSeconds: 1800,
  });
  assert.equal(Object.isFrozen(config), true);
});

test("requires owner and workspace identifiers", () => {
  assert.throws(() => loadAppConfig({ WORKSPACE_ID: "workspace-1" }));
  assert.throws(() => loadAppConfig({ OWNER_ACTOR_ID: "owner-1" }));
});

test("rejects invalid environment and unsafe session lifetime", () => {
  assert.throws(() => loadAppConfig({
    NODE_ENV: "staging",
    OWNER_ACTOR_ID: "owner-1",
    WORKSPACE_ID: "workspace-1",
  }));
  assert.throws(() => loadAppConfig({
    NODE_ENV: "production",
    OWNER_ACTOR_ID: "owner-1",
    WORKSPACE_ID: "workspace-1",
    SESSION_TTL_SECONDS: "0",
  }));
  assert.throws(() => loadAppConfig({
    NODE_ENV: "production",
    OWNER_ACTOR_ID: "owner-1",
    WORKSPACE_ID: "workspace-1",
    SESSION_TTL_SECONDS: "999999",
  }));
});
