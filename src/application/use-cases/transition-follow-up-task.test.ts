import test from "node:test";
import assert from "node:assert/strict";
import { TransitionFollowUpTask } from "./transition-follow-up-task.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

const task: FollowUpTask = {
  id: "task-1", workspaceId: "workspace-1", title: "Retorno do aluno",
  dueAt: "2026-11-10T12:00:00.000Z", priority: "normal", status: "open",
  source: "trainer", idempotencyKey: "task-1", createdAt: "2026-11-06T12:00:00.000Z",
};

function setup(found: FollowUpTask | null = task, updateResult = true) {
  const updates: FollowUpTask[] = [];
  const repo: FollowUpTaskRepository = {
    async create() {},
    async findByIdempotencyKey() { return null; },
    async findById(workspaceId, id) {
      assert.equal(workspaceId, "workspace-1");
      assert.equal(id, "task-1");
      return found;
    },
    async listOpen() { return []; },
    async update(value, expectedStatus) {
      assert.equal(expectedStatus, "open");
      updates.push(value);
      return updateResult;
    },
  };
  return { useCase: new TransitionFollowUpTask(repo), updates };
}

test("completes an open task using optimistic status transition", async () => {
  const ctx = setup();
  const result = await ctx.useCase.complete("workspace-1", "task-1", "2026-11-07T12:00:00.000Z");
  assert.equal(result.status, "completed");
  assert.equal(ctx.updates.length, 1);
});

test("cancels an open task", async () => {
  const ctx = setup();
  const result = await ctx.useCase.cancel("workspace-1", "task-1");
  assert.equal(result.status, "cancelled");
});

test("does not reveal tasks outside the requested workspace", async () => {
  const ctx = setup({ ...task, workspaceId: "another-workspace" });
  await assert.rejects(ctx.useCase.complete("workspace-1", "task-1", "2026-11-07T12:00:00.000Z"), /not found/);
  assert.equal(ctx.updates.length, 0);
});

test("reports concurrent state changes instead of overwriting", async () => {
  const ctx = setup(task, false);
  await assert.rejects(ctx.useCase.cancel("workspace-1", "task-1"), /changed before cancellation/);
});
