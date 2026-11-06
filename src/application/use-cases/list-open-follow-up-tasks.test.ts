import test from "node:test";
import assert from "node:assert/strict";
import { ListOpenFollowUpTasks } from "./list-open-follow-up-tasks.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

const task: FollowUpTask = {
  id: "task-1", workspaceId: "workspace-1", title: "Retorno",
  dueAt: "2026-11-10T12:00:00.000Z", priority: "normal", status: "open",
  source: "trainer", idempotencyKey: "task-1", createdAt: "2026-11-06T12:00:00.000Z",
};

function setup(result: readonly FollowUpTask[]) {
  let receivedWorkspace = "";
  let receivedDueBefore: string | undefined;
  const repository: FollowUpTaskRepository = {
    async create() {},
    async findByIdempotencyKey() { return null; },
    async findById() { return null; },
    async listOpen(workspaceId, dueBefore) {
      receivedWorkspace = workspaceId;
      receivedDueBefore = dueBefore;
      return result;
    },
    async update() { return true; },
  };
  return { useCase: new ListOpenFollowUpTasks(repository), get receivedWorkspace() { return receivedWorkspace; }, get receivedDueBefore() { return receivedDueBefore; } };
}

test("lists open tasks for the requested workspace and deadline", async () => {
  const ctx = setup([task]);
  const result = await ctx.useCase.execute("workspace-1", "2026-11-15T00:00:00.000Z");
  assert.equal(result.length, 1);
  assert.equal(ctx.receivedWorkspace, "workspace-1");
  assert.equal(ctx.receivedDueBefore, "2026-11-15T00:00:00.000Z");
});

test("rejects records from another workspace", async () => {
  const ctx = setup([{ ...task, workspaceId: "other" }]);
  await assert.rejects(ctx.useCase.execute("workspace-1"), /outside the requested scope/);
});

test("rejects invalid deadline timestamps", async () => {
  const ctx = setup([]);
  await assert.rejects(ctx.useCase.execute("workspace-1", "tomorrow"), /UTC ISO-8601/);
});

test("rejects deadlines without an explicit UTC timezone", async () => {
  const ctx = setup([]);
  await assert.rejects(ctx.useCase.execute("workspace-1", "2026-11-15T00:00:00"), /UTC ISO-8601/);
});

test("rejects duplicate IDs returned by the repository", async () => {
  const ctx = setup([task, task]);
  await assert.rejects(ctx.useCase.execute("workspace-1"), /duplicate task IDs/);
});

test("rejects tasks after the requested due date", async () => {
  const ctx = setup([task]);
  await assert.rejects(
    ctx.useCase.execute("workspace-1", "2026-11-09T00:00:00.000Z"),
    /after the requested due date/,
  );
});

test("returns tasks in deterministic due-date order", async () => {
  const later = { ...task, id: "task-2", dueAt: "2026-11-12T12:00:00.000Z" };
  const earlier = { ...task, id: "task-3", dueAt: "2026-11-08T12:00:00.000Z" };
  const ctx = setup([later, earlier, task]);
  const result = await ctx.useCase.execute("workspace-1");
  assert.deepEqual(result.map((item) => item.id), ["task-3", "task-1", "task-2"]);
});
