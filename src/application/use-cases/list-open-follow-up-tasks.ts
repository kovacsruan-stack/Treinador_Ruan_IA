import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

export class ListOpenFollowUpTasks {
  public constructor(private readonly repository: FollowUpTaskRepository) {}

  public async execute(workspaceId: string, dueBefore?: string): Promise<readonly FollowUpTask[]> {
    assertNonEmptyString(workspaceId, "workspaceId");
    if (dueBefore !== undefined && !isValidUtcTimestamp(dueBefore)) {
      throw new DomainError("VALIDATION_ERROR", "dueBefore must be a valid UTC ISO-8601 timestamp.");
    }
    const tasks = await this.repository.listOpen(workspaceId, dueBefore);
    const ids = new Set<string>();
    for (const task of tasks) {
      if (task.workspaceId !== workspaceId || task.status !== "open") {
        throw new DomainError("VALIDATION_ERROR", "Task repository returned a record outside the requested scope.");
      }
      if (ids.has(task.id)) {
        throw new DomainError("VALIDATION_ERROR", "Task repository returned duplicate task IDs.");
      }
      ids.add(task.id);
    }
    return Object.freeze([...tasks]);
  }
}
