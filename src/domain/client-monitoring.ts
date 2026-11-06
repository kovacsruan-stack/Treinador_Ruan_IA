import { DomainError, assertNonEmptyString } from "./errors.js";

export type ClientEventType =
  | "onboarding_completed"
  | "plan_approved"
  | "check_in_sent"
  | "check_in_answered"
  | "assessment_completed"
  | "pause_requested"
  | "cancellation_reported"
  | "follow_up_needed";

export interface ClientManagementEvent {
  readonly eventId: string;
  readonly workspaceId: string;
  readonly studentKey: string;
  readonly type: ClientEventType;
  readonly occurredAt: string;
  readonly source: "mfit_mcp" | "trainer_report" | "student_report" | "derived";
  readonly note?: string;
}

export interface SessionFeedback {
  readonly sessionId: string;
  readonly studentKey: string;
  readonly planned: boolean;
  readonly completed: boolean;
  readonly durationMinutes?: number;
  readonly sessionRpe?: number;
  readonly reportedPainOrConcern: boolean;
  readonly recordedAt: string;
}

export interface TrainingMonitoringSummary {
  readonly plannedSessions: number;
  readonly completedSessions: number;
  readonly adherencePercentage: number | null;
  readonly sessionLoads: readonly { readonly sessionId: string; readonly load: number }[];
  readonly sessionsWithoutLoad: readonly string[];
  readonly safetyReviewRecommended: boolean;
  readonly interpretation: "descriptive_only";
}

const EVENT_TYPES: readonly ClientEventType[] = [
  "onboarding_completed", "plan_approved", "check_in_sent", "check_in_answered",
  "assessment_completed", "pause_requested", "cancellation_reported", "follow_up_needed",
];

export function validateClientManagementEvent(event: ClientManagementEvent): ClientManagementEvent {
  assertNonEmptyString(event.eventId, "eventId");
  assertNonEmptyString(event.workspaceId, "workspaceId");
  assertNonEmptyString(event.studentKey, "studentKey");
  if (!EVENT_TYPES.includes(event.type)) throw new DomainError("VALIDATION_ERROR", "Client event type is invalid.");
  if (!Number.isFinite(Date.parse(event.occurredAt))) throw new DomainError("VALIDATION_ERROR", "occurredAt must be a valid timestamp.");
  if (!["mfit_mcp", "trainer_report", "student_report", "derived"].includes(event.source)) {
    throw new DomainError("VALIDATION_ERROR", "Client event source is invalid.");
  }
  return Object.freeze({ ...event });
}

/** Calculates descriptive adherence and session-RPE load only when duration and RPE are valid. */
export function summarizeTrainingMonitoring(sessions: readonly SessionFeedback[]): TrainingMonitoringSummary {
  const ids = new Set<string>();
  let plannedSessions = 0;
  let completedSessions = 0;
  let safetyReviewRecommended = false;
  const sessionLoads: { sessionId: string; load: number }[] = [];
  const sessionsWithoutLoad: string[] = [];

  for (const session of sessions) {
    assertNonEmptyString(session.sessionId, "sessionId");
    assertNonEmptyString(session.studentKey, "studentKey");
    if (ids.has(session.sessionId)) throw new DomainError("VALIDATION_ERROR", `Duplicate sessionId: ${session.sessionId}.`);
    ids.add(session.sessionId);
    if (!Number.isFinite(Date.parse(session.recordedAt))) throw new DomainError("VALIDATION_ERROR", "recordedAt must be a valid timestamp.");
    if (typeof session.planned !== "boolean" || typeof session.completed !== "boolean" ||
        typeof session.reportedPainOrConcern !== "boolean") {
      throw new DomainError("VALIDATION_ERROR", "Session flags must be boolean.");
    }
    if (session.durationMinutes !== undefined &&
        (!Number.isFinite(session.durationMinutes) || session.durationMinutes <= 0 || session.durationMinutes > 1440)) {
      throw new DomainError("VALIDATION_ERROR", "durationMinutes must be between 0 and 1440.");
    }
    if (session.sessionRpe !== undefined &&
        (!Number.isFinite(session.sessionRpe) || session.sessionRpe < 0 || session.sessionRpe > 10)) {
      throw new DomainError("VALIDATION_ERROR", "sessionRpe must be between 0 and 10.");
    }
    if (session.completed && !session.planned) {
      throw new DomainError("VALIDATION_ERROR", "A completed session must be marked as planned for this summary.");
    }
    if (session.planned) {
      plannedSessions += 1;
      if (session.completed) completedSessions += 1;
    }
    if (session.reportedPainOrConcern) safetyReviewRecommended = true;
    if (session.completed && session.durationMinutes !== undefined && session.sessionRpe !== undefined) {
      sessionLoads.push(Object.freeze({ sessionId: session.sessionId, load: session.durationMinutes * session.sessionRpe }));
    } else if (session.completed) {
      sessionsWithoutLoad.push(session.sessionId);
    }
  }

  return Object.freeze({
    plannedSessions,
    completedSessions,
    adherencePercentage: plannedSessions === 0 ? null : Math.round((completedSessions / plannedSessions) * 100),
    sessionLoads: Object.freeze(sessionLoads),
    sessionsWithoutLoad: Object.freeze(sessionsWithoutLoad),
    safetyReviewRecommended,
    interpretation: "descriptive_only",
  });
}
