import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "./errors.js";
import type { DataSource, Confidence, Completeness } from "./provenance.js";

export type StudentHistoryEventType =
  | "profile_created" | "profile_updated" | "training_assigned" | "training_completed"
  | "evaluation_recorded" | "check_in" | "attendance_recorded" | "task_created"
  | "task_completed" | "message_authorized" | "note_recorded";

export interface StudentHistoryEvent {
  readonly id: string;
  readonly workspaceId: string;
  readonly studentKey: string;
  readonly type: StudentHistoryEventType;
  readonly occurredAt: string;
  readonly recordedAt: string;
  readonly source: DataSource;
  readonly confidence: Confidence;
  readonly completeness: Completeness;
  readonly summary: string;
  readonly externalReference?: string;
  readonly correlationId?: string;
}

const TYPES: readonly StudentHistoryEventType[] = [
  "profile_created", "profile_updated", "training_assigned", "training_completed",
  "evaluation_recorded", "check_in", "attendance_recorded", "task_created",
  "task_completed", "message_authorized", "note_recorded",
];

export function createStudentHistoryEvent(input: StudentHistoryEvent): StudentHistoryEvent {
  assertNonEmptyString(input.id, "id");
  assertNonEmptyString(input.workspaceId, "workspaceId");
  assertNonEmptyString(input.studentKey, "studentKey");
  assertNonEmptyString(input.summary, "summary");
  if (input.summary.length > 500) throw new DomainError("VALIDATION_ERROR", "History summary must not exceed 500 characters.");
  if (!TYPES.includes(input.type)) throw new DomainError("VALIDATION_ERROR", "History event type is invalid.");
  if (!isValidUtcTimestamp(input.occurredAt) || !isValidUtcTimestamp(input.recordedAt)) {
    throw new DomainError("VALIDATION_ERROR", "History timestamps must be valid UTC ISO-8601 timestamps.");
  }
  if (Date.parse(input.recordedAt) < Date.parse(input.occurredAt)) {
    throw new DomainError("VALIDATION_ERROR", "recordedAt cannot precede occurredAt.");
  }
  if (![ "mfit_mcp", "trainer_report", "student_report", "derived" ].includes(input.source) ||
      ![ "observed", "reported", "inferred", "recommended" ].includes(input.confidence) ||
      ![ "complete", "partial", "unknown" ].includes(input.completeness)) {
    throw new DomainError("VALIDATION_ERROR", "History provenance is invalid.");
  }
  if (input.externalReference !== undefined) assertNonEmptyString(input.externalReference, "externalReference");
  if (input.correlationId !== undefined) assertNonEmptyString(input.correlationId, "correlationId");
  return Object.freeze({ ...input });
}

export function buildStudentTimeline(events: readonly StudentHistoryEvent[]): readonly StudentHistoryEvent[] {
  const ids = new Set<string>();
  let workspaceId: string | undefined;
  let studentKey: string | undefined;
  for (const event of events) {
    createStudentHistoryEvent(event);
    if (ids.has(event.id)) throw new DomainError("CONFLICT", `Duplicate history event id: ${event.id}.`);
    ids.add(event.id);
    if (workspaceId !== undefined && workspaceId !== event.workspaceId) {
      throw new DomainError("VALIDATION_ERROR", "Timeline cannot mix workspaces.");
    }
    if (studentKey !== undefined && studentKey !== event.studentKey) {
      throw new DomainError("VALIDATION_ERROR", "Timeline cannot mix students.");
    }
    workspaceId = event.workspaceId;
    studentKey = event.studentKey;
  }
  return Object.freeze([...events].sort((a, b) =>
    Date.parse(b.occurredAt) - Date.parse(a.occurredAt) || a.id.localeCompare(b.id)
  ));
}
