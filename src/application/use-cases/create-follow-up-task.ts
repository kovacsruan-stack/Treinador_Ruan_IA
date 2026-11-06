import { createFollowUpTask } from "../../domain/follow-up-task.js";
import { DomainError } from "../../domain/errors.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

function sameTask(left: FollowUpTask, right: FollowUpTask): boolean {
  return left.id === right.id &&
    left.workspaceId === right.workspaceId &&
    left.studentKey === right.studentKey &&
    left.title === right.title &&
    left.description === right.description &&
    left.dueAt === right.dueAt &&
    left.priority === right.priority &&
    left.status === right.status &&
    left.source === right.source &&
    left.idempotencyKey === right.idempotencyKey &&
    left.createdAt === right.createdAt &&
    left.completedAt === right.completedAt;
}

export class CreateFollowUpTask {
  public constructor(private readonly repository: FollowUpTaskRepository) {}

  public async execute(input: FollowUpTask): Promise<FollowUpTask> {
    const task = createFollowUpTask(input);
    const existing = await this.repository.findByIdempotencyKey(task.workspaceId, task.idempotencyKey);
    if (existing) {
      if (sameTask(existing, task)) return existing;
      throw new DomainError("VALIDATION_ERROR", "Idempotency key already belongs to a different task.");
    }
    // A unique constraint on (workspaceId, idempotencyKey) is mandatory in the concrete adapter.
    await this.repository.create(task);
    return task;
  }
}
