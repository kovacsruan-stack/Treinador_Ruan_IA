import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { cancelFollowUpTask, completeFollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

export class TransitionFollowUpTask {
  public constructor(private readonly repository: FollowUpTaskRepository) {}

  public async complete(workspaceId: string, taskId: string, completedAt: string): Promise<FollowUpTask> {
    assertNonEmptyString(workspaceId, "workspaceId");
    assertNonEmptyString(taskId, "taskId");
    const task = await this.requireTask(workspaceId, taskId);
    const updated = completeFollowUpTask(task, completedAt);
    if (!await this.repository.update(updated, "open")) {
      throw new DomainError("CONFLICT", "Task changed before completion; reload and retry.");
    }
    return updated;
  }

  public async cancel(workspaceId: string, taskId: string): Promise<FollowUpTask> {
    assertNonEmptyString(workspaceId, "workspaceId");
    assertNonEmptyString(taskId, "taskId");
    const task = await this.requireTask(workspaceId, taskId);
    const updated = cancelFollowUpTask(task);
    if (!await this.repository.update(updated, "open")) {
      throw new DomainError("CONFLICT", "Task changed before cancellation; reload and retry.");
    }
    return updated;
  }

  private async requireTask(workspaceId: string, taskId: string): Promise<FollowUpTask> {
    const task = await this.repository.findById(workspaceId, taskId);
    if (!task) throw new DomainError("NOT_FOUND", "Follow-up task was not found.");
    if (task.workspaceId !== workspaceId) {
      throw new DomainError("NOT_FOUND", "Follow-up task was not found.");
    }
    return task;
  }
}
