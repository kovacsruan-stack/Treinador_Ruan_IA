import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";
import { createFollowUpTask } from "../../domain/follow-up-task.js";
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
    for (const rawTask of tasks) {
      const task = createFollowUpTask(rawTask);
      if (task.workspaceId !== workspaceId || task.status !== "open") {
        throw new DomainError("VALIDATION_ERROR", "Task repository returned a record outside the requested scope.");
      }
      if (dueBefore !== undefined && Date.parse(task.dueAt) > Date.parse(dueBefore)) {
        throw new DomainError("VALIDATION_ERROR", "Task repository returned a task after the requested due date.");
      }
      if (ids.has(task.id)) {
        throw new DomainError("CONFLICT", "Task repository returned duplicate task IDs.");
      }
      ids.add(task.id);
    }
    // Stable ordering makes dashboards and repeated queries deterministic.
    return Object.freeze([...tasks].sort((left, right) =>
      Date.parse(left.dueAt) - Date.parse(right.dueAt) ||
      (left.priority === right.priority ? 0 : left.priority === "high" ? -1 : right.priority === "high" ? 1 : 0) ||
      left.id.localeCompare(right.id),
    ));
  }
}
