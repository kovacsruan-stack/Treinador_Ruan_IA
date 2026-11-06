import test from "node:test";
import assert from "node:assert/strict";
import { completeFollowUpTask, createFollowUpTask } from "./follow-up-task.js";
import type { FollowUpTask } from "./follow-up-task.js";

const task: FollowUpTask = {
  id: "task-1", workspaceId: "workspace-1", title: "Retorno do aluno",
  dueAt: "2026-11-10T12:00:00.000Z", priority: "normal", status: "open",
  source: "trainer", idempotencyKey: "task-1", createdAt: "2026-11-06T12:00:00.000Z",
};

test("completes an open task with an immutable completion timestamp", () => {
  const completed = completeFollowUpTask(task, "2026-11-07T12:00:00.000Z");
  assert.equal(completed.status, "completed");
  assert.equal(completed.completedAt, "2026-11-07T12:00:00.000Z");
  assert.equal(task.status, "open");
});

test("does not allow completing a cancelled task", () => {
  const cancelled = createFollowUpTask({ ...task, status: "cancelled" });
  assert.throws(() => completeFollowUpTask(cancelled, "2026-11-07T12:00:00.000Z"), /Only open tasks/);
});

test("requires completedAt for completed task records", () => {
  assert.throws(() => createFollowUpTask({ ...task, status: "completed" }), /require a valid completedAt/);
});

test("rejects timestamps without an explicit UTC timezone", () => {
  assert.throws(() => createFollowUpTask({ ...task, dueAt: "2026-11-10T12:00:00" }), /UTC ISO-8601/);
});

test("rejects impossible calendar dates in timestamps", () => {
  assert.throws(() => createFollowUpTask({ ...task, dueAt: "2026-02-30T12:00:00.000Z" }), /UTC ISO-8601/);
});

test("rejects completion timestamps without an explicit UTC timezone", () => {
  assert.throws(() => completeFollowUpTask(task, "2026-11-07T12:00:00"), /UTC ISO-8601/);
});
