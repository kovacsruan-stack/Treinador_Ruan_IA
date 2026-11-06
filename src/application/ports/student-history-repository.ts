import type { StudentHistoryEvent } from "../../domain/student-history.js";

export interface StudentHistoryQuery {
  readonly workspaceId: string;
  readonly studentKey: string;
  readonly from?: string;
  readonly to?: string;
  readonly limit: number;
}

export interface StudentHistoryRepository {
  append(event: StudentHistoryEvent): Promise<"created" | "duplicate">;
  list(query: StudentHistoryQuery): Promise<readonly StudentHistoryEvent[]>;
}
