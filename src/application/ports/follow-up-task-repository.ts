import type { FollowUpTask } from "../../domain/follow-up-task.js";

export interface FollowUpTaskRepository {
  create(task: FollowUpTask): Promise<void>;
  findByIdempotencyKey(workspaceId: string, idempotencyKey: string): Promise<FollowUpTask | null>;\n  findById(workspaceId: string, id: string): Promise<FollowUpTask | null>;
  listOpen(workspaceId: string, dueBefore?: string): Promise<readonly FollowUpTask[]>;
  update(task: FollowUpTask, expectedStatus: FollowUpTask["status"]): Promise<boolean>;
}
