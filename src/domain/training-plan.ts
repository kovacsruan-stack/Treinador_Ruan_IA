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
  readonly exercises: readonly {
    readonly exerciseName: string;
    readonly weeklySets: number;
    readonly scheduledDays: readonly Weekday[];
  }[];
}

export function validateTrainingPlan(plan: TrainingPlan): TrainingPlan {
  assertNonEmptyString(plan.planId, "planId");
  assertNonEmptyString(plan.title, "title");
  const start = Date.parse(plan.startDate);
  const end = Date.parse(plan.endDate);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
    throw new DomainError("VALIDATION_ERROR", "Training plan dates must be valid and ordered.");
  }
  if (plan.sessions.length === 0) {
    throw new DomainError("VALIDATION_ERROR", "Training plan must contain at least one scheduled session.");
  }

  const sessionIds = new Set<string>();
  for (const item of plan.sessions) {
    assertNonEmptyString(item.sessionId, "sessionId");
    if (sessionIds.has(item.sessionId)) {
      throw new DomainError("VALIDATION_ERROR", `Duplicate sessionId: ${item.sessionId}.`);
    }
    sessionIds.add(item.sessionId);
    assertSessionReadyForPublication(item.session);
  }

  return Object.freeze({
    ...plan,
    sessions: Object.freeze(plan.sessions.map((item) => Object.freeze({
      ...item,
      session: Object.freeze({ ...item.session, exercises: Object.freeze([...item.session.exercises]) }),
    }))),
  });
}

/** Counts prescribed sets only. It does not estimate effective volume or recovery capacity. */
export function summarizeWeeklyTraining(plan: TrainingPlan): WeeklyTrainingSummary {
  const validPlan = validateTrainingPlan(plan);
  const totals = new Map<string, { exerciseName: string; weeklySets: number; days: Set<Weekday> }>();

  for (const scheduled of validPlan.sessions) {
    for (const exercise of scheduled.session.exercises) {
      const key = exercise.exerciseName.trim().toLocaleLowerCase("pt-BR");
      const current = totals.get(key) ?? {
        exerciseName: exercise.exerciseName.trim(),
        weeklySets: 0,
        days: new Set<Weekday>(),
      };
      current.weeklySets += exercise.sets;
      current.days.add(scheduled.weekday);
      totals.set(key, current);
    }
  }

  const exercises = [...totals.values()]
    .sort((a, b) => a.exerciseName.localeCompare(b.exerciseName, "pt-BR"))
    .map((item) => Object.freeze({
      exerciseName: item.exerciseName,
      weeklySets: item.weeklySets,
      scheduledDays: Object.freeze([...item.days]),
    }));

  return Object.freeze({
    scheduledSessions: validPlan.sessions.length,
    totalPrescribedSets: exercises.reduce((total, item) => total + item.weeklySets, 0),
    exercises: Object.freeze(exercises),
  });
}
