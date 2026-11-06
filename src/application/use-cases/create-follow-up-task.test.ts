import test from "node:test";
import assert from "node:assert/strict";
import { CreateFollowUpTask } from "./create-follow-up-task.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

const task: FollowUpTask = {
  id: "task-1", workspaceId: "workspace-1", studentKey: "student-1",
  title: "Confirmar adaptação do treino", dueAt: "2026-11-10T12:00:00.000Z",
  priority: "normal", status: "open", source: "automation",
  idempotencyKey: "follow-up:student-1:2026-11-10", createdAt: "2026-11-06T12:00:00.000Z",
};

function makeRepository(existing: FollowUpTask | null = null) {
  const created: FollowUpTask[] = [];
  const repository: FollowUpTaskRepository = {
    async create(value) { created.push(value); },
    async findByIdempotencyKey() { return existing; },
    async findById() { return null; },
    async listOpen() { return []; },
    async update() { return true; },
  };
  return { repository, created };
}

test("creates a valid follow-up task", async () => {
  const repo = makeRepository();
  const result = await new CreateFollowUpTask(repo.repository).execute(task);
  assert.equal(result.id, task.id);
  assert.equal(repo.created.length, 1);
});

test("returns existing task for an exact idempotent retry", async () => {
  const repo = makeRepository(task);
  const result = await new CreateFollowUpTask(repo.repository).execute(task);
  assert.deepEqual(result, task);
  assert.equal(repo.created.length, 0);
});

test("rejects idempotency key reuse with a different task", async () => {
  const repo = makeRepository(task);
  await assert.rejects(
    new CreateFollowUpTask(repo.repository).execute({ ...task, title: "Outra tarefa" }),
    /different task/,
  );
  assert.equal(repo.created.length, 0);
});
