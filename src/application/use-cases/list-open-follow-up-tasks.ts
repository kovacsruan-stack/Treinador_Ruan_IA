import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";

export class ListOpenFollowUpTasks {
  public constructor(private readonly repository: FollowUpTaskRepository) {}

  public async execute(workspaceId: string, dueBefore?: string): Promise<readonly FollowUpTask[]> {
    assertNonEmptyString(workspaceId, "workspaceId");
    if (dueBefore !== undefined && !Number.isFinite(Date.parse(dueBefore))) {
      throw new DomainError("VALIDATION_ERROR", "dueBefore must be a valid timestamp.");
    }
    const tasks = await this.repository.listOpen(workspaceId, dueBefore);
    for (const task of tasks) {
      if (task.workspaceId !== workspaceId || task.status !== "open") {
        throw new DomainError("VALIDATION_ERROR", "Task repository returned a record outside the requested scope.");
      }
    }
    return Object.freeze([...tasks]);
  }
}
