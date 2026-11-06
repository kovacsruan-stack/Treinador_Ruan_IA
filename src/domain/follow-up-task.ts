import { DomainError, assertNonEmptyString } from "./errors.js";

export type FollowUpTaskStatus = "open" | "completed" | "cancelled";
export type FollowUpTaskPriority = "low" | "normal" | "high";
export type FollowUpTaskSource = "trainer" | "automation" | "mfit";

export interface FollowUpTask {
  readonly id: string;
  readonly workspaceId: string;
  readonly studentKey?: string;
  readonly title: string;
  readonly description?: string;
  readonly dueAt: string;
  readonly priority: FollowUpTaskPriority;
  readonly status: FollowUpTaskStatus;
  readonly source: FollowUpTaskSource;
  readonly idempotencyKey: string;
  readonly createdAt: string;
  readonly completedAt?: string;
}

export function createFollowUpTask(input: FollowUpTask): FollowUpTask {
  assertNonEmptyString(input.id, "id");
  assertNonEmptyString(input.workspaceId, "workspaceId");
  assertNonEmptyString(input.title, "title");
  assertNonEmptyString(input.idempotencyKey, "idempotencyKey");
  if (input.studentKey !== undefined) assertNonEmptyString(input.studentKey, "studentKey");
  if (input.description !== undefined && input.description.length > 1000) {
    throw new DomainError("VALIDATION_ERROR", "Task description must not exceed 1000 characters.");
  }
  if (!Number.isFinite(Date.parse(input.dueAt)) || !Number.isFinite(Date.parse(input.createdAt))) {
    throw new DomainError("VALIDATION_ERROR", "Task dates must be valid timestamps.");
  }
  if (!["low", "normal", "high"].includes(input.priority) ||
      !["open", "completed", "cancelled"].includes(input.status) ||
      !["trainer", "automation", "mfit"].includes(input.source)) {
    throw new DomainError("VALIDATION_ERROR", "Task priority, status or source is invalid.");
  }
  if (input.status === "completed" && (!input.completedAt || !Number.isFinite(Date.parse(input.completedAt)))) {
    throw new DomainError("VALIDATION_ERROR", "Completed tasks require a valid completedAt timestamp.");
  }
  if (input.status !== "completed" && input.completedAt !== undefined) {
    throw new DomainError("VALIDATION_ERROR", "Only completed tasks may include completedAt.");
  }
  return Object.freeze({ ...input });
}

export function completeFollowUpTask(task: FollowUpTask, completedAt: string): FollowUpTask {
  if (task.status !== "open") throw new DomainError("VALIDATION_ERROR", "Only open tasks can be completed.");
  if (!Number.isFinite(Date.parse(completedAt))) throw new DomainError("VALIDATION_ERROR", "completedAt must be a valid timestamp.");
  return createFollowUpTask({ ...task, status: "completed", completedAt });
}

export function cancelFollowUpTask(task: FollowUpTask): FollowUpTask {
  if (task.status !== "open") throw new DomainError("VALIDATION_ERROR", "Only open tasks can be cancelled.");
  return createFollowUpTask({ ...task, status: "cancelled" });
}
