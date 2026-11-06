import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";
import { buildStudentTimeline } from "../../domain/student-history.js";
import type { StudentHistoryEvent } from "../../domain/student-history.js";
import type { StudentHistoryRepository } from "../ports/student-history-repository.js";

export interface StudentTimelineQuery {
  readonly workspaceId: string;
  readonly studentKey: string;
  readonly from?: string;
  readonly to?: string;
  readonly limit?: number;
}

export class GetStudentTimeline {
  public constructor(private readonly repository: StudentHistoryRepository) {}

  public async execute(query: StudentTimelineQuery): Promise<readonly StudentHistoryEvent[]> {
    assertNonEmptyString(query.workspaceId, "workspaceId");
    assertNonEmptyString(query.studentKey, "studentKey");
    if (query.from !== undefined && !isValidUtcTimestamp(query.from)) {
      throw new DomainError("VALIDATION_ERROR", "from must be a UTC ISO-8601 timestamp.");
    }
    if (query.to !== undefined && !isValidUtcTimestamp(query.to)) {
      throw new DomainError("VALIDATION_ERROR", "to must be a UTC ISO-8601 timestamp.");
    }
    if (query.from && query.to && Date.parse(query.from) > Date.parse(query.to)) {
      throw new DomainError("VALIDATION_ERROR", "from cannot be later than to.");
    }
    const limit = query.limit ?? 50;
    if (!Number.isInteger(limit) || limit < 1 || limit > 200) {
      throw new DomainError("VALIDATION_ERROR", "limit must be an integer between 1 and 200.");
    }
    const events = await this.repository.list({ ...query, limit });
    if (events.length > limit) {
      throw new DomainError("CONFLICT", "History repository returned more records than requested.");
    }
    for (const event of events) {
      if (event.workspaceId !== query.workspaceId || event.studentKey !== query.studentKey) {
        throw new DomainError("VALIDATION_ERROR", "History repository returned a record outside the requested scope.");
      }
      const occurredAt = Date.parse(event.occurredAt);
      if ((query.from && occurredAt < Date.parse(query.from)) ||
          (query.to && occurredAt > Date.parse(query.to))) {
        throw new DomainError("VALIDATION_ERROR", "History repository returned a record outside the requested time range.");
      }
    }
    return buildStudentTimeline(events);
  }
}
