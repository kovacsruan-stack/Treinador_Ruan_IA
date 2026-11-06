import { DomainError, assertNonEmptyString } from "./errors.js";
import { assertSessionReadyForPublication, type TrainingSession } from "./training.js";

export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
export interface ScheduledTrainingSession {
  readonly sessionId: string;
  readonly weekday: Weekday;
  readonly session: TrainingSession;
}
export interface TrainingPlan {
  readonly planId: string;
  readonly title: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly sessions: readonly ScheduledTrainingSession[];
}
export interface WeeklyTrainingSummary {
  readonly scheduledSessions: number;
  readonly totalPrescribedSets: number;
  readonly exercises: readonly { readonly exerciseName: string; readonly weeklySets: number; readonly scheduledDays: readonly Weekday[] }[];
}

function parseCalendarDate(value: string, field: string): number {
  assertNonEmptyString(value, field);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new DomainError("VALIDATION_ERROR", `${field} must use YYYY-MM-DD format.`);
  }
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
    throw new DomainError("VALIDATION_ERROR", `${field} is not a valid calendar date.`);
  }
  return timestamp;
}

export function validateTrainingPlan(plan: TrainingPlan): TrainingPlan {
  assertNonEmptyString(plan.planId, "planId");
  assertNonEmptyString(plan.title, "title");
  const start = parseCalendarDate(plan.startDate, "startDate");
  const end = parseCalendarDate(plan.endDate, "endDate");
  if (start > end) throw new DomainError("VALIDATION_ERROR", "Training plan dates must be ordered.");
  if (plan.sessions.length === 0) throw new DomainError("VALIDATION_ERROR", "Training plan must contain at least one scheduled session.");

  const sessionIds = new Set<string>();
  const validWeekdays: readonly Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  for (const item of plan.sessions) {
    assertNonEmptyString(item.sessionId, "sessionId");
    if (sessionIds.has(item.sessionId)) throw new DomainError("VALIDATION_ERROR", `Duplicate sessionId: ${item.sessionId}.`);
    if (!validWeekdays.includes(item.weekday)) throw new DomainError("VALIDATION_ERROR", "Scheduled weekday is invalid.");
    sessionIds.add(item.sessionId);
    assertSessionReadyForPublication(item.session);
  }

  return Object.freeze({
    ...plan,
    sessions: Object.freeze(plan.sessions.map((item) => Object.freeze({
      ...item,
      session: Object.freeze({ ...item.session, exercises: Object.freeze(item.session.exercises.map((exercise) => Object.freeze({ ...exercise }))) }),
    }))),
  });
}

/** Counts prescribed sets only, not effective volume, recovery, or actual completed work. */
export function summarizeWeeklyTraining(plan: TrainingPlan): WeeklyTrainingSummary {
  const validPlan = validateTrainingPlan(plan);
  const totals = new Map<string, { exerciseName: string; weeklySets: number; days: Set<Weekday> }>();
  for (const scheduled of validPlan.sessions) {
    for (const exercise of scheduled.session.exercises) {
      const key = exercise.exerciseName.trim().toLocaleLowerCase("pt-BR");
      const current = totals.get(key) ?? { exerciseName: exercise.exerciseName.trim(), weeklySets: 0, days: new Set<Weekday>() };
      current.weeklySets += exercise.sets;
      current.days.add(scheduled.weekday);
      totals.set(key, current);
    }
  }
  const exercises = [...totals.values()]
    .sort((a, b) => a.exerciseName.localeCompare(b.exerciseName, "pt-BR"))
    .map((item) => Object.freeze({ exerciseName: item.exerciseName, weeklySets: item.weeklySets, scheduledDays: Object.freeze([...item.days]) }));
  return Object.freeze({
    scheduledSessions: validPlan.sessions.length,
    totalPrescribedSets: exercises.reduce((total, item) => total + item.weeklySets, 0),
    exercises: Object.freeze(exercises),
  });
}
