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
      const validatedExisting = createFollowUpTask(existing);
      if (validatedExisting.workspaceId !== task.workspaceId ||
          validatedExisting.idempotencyKey !== task.idempotencyKey) {
        throw new DomainError("CONFLICT", "Task repository returned a record outside the idempotency scope.");
      }
      if (sameTask(validatedExisting, task)) return validatedExisting;
      throw new DomainError("CONFLICT", "Idempotency key already belongs to a different task.");
    }
    // The adapter must enforce a unique (workspaceId, idempotencyKey) constraint atomically.
    await this.repository.create(task);
    return task;
  }
}
