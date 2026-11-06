import { DomainError, assertNonEmptyString } from "./errors.js";

export type TrainingAudience = "adult" | "kids";
export type TrainingReviewStatus = "not_required" | "pending" | "reviewed";
export type TrainingModality = "strength" | "functional" | "mobility" | "conditioning";

export interface ExercisePrescription {
  readonly exerciseName: string;
  readonly sets: number;
  readonly repetitions?: number;
  readonly durationSeconds?: number;
  readonly perceivedExertion?: number;
  readonly restSeconds: number;
  readonly notes?: string;
}

export interface TrainingSession {
  readonly audience: TrainingAudience;
  readonly modality: TrainingModality;
  readonly exercises: readonly ExercisePrescription[];
  readonly supervised: boolean;
  readonly safetyReview: TrainingReviewStatus;
  readonly unresolvedPainOrRestrictionReport: boolean;
}

export function validateExercisePrescription(input: ExercisePrescription): ExercisePrescription {
  assertNonEmptyString(input.exerciseName, "exerciseName");
  if (!Number.isInteger(input.sets) || input.sets < 1 || input.sets > 20) {
    throw new DomainError("VALIDATION_ERROR", "sets must be an integer between 1 and 20.");
  }
  if (input.repetitions !== undefined && (!Number.isInteger(input.repetitions) || input.repetitions < 1 || input.repetitions > 100)) {
    throw new DomainError("VALIDATION_ERROR", "repetitions must be an integer between 1 and 100.");
  }
  if (input.durationSeconds !== undefined && (!Number.isInteger(input.durationSeconds) || input.durationSeconds < 1 || input.durationSeconds > 7200)) {
    throw new DomainError("VALIDATION_ERROR", "durationSeconds must be an integer between 1 and 7200.");
  }
  if (input.repetitions === undefined && input.durationSeconds === undefined) {
    throw new DomainError("VALIDATION_ERROR", "Each exercise requires repetitions or durationSeconds.");
  }
  if (input.perceivedExertion !== undefined && (!Number.isFinite(input.perceivedExertion) || input.perceivedExertion < 1 || input.perceivedExertion > 10)) {
    throw new DomainError("VALIDATION_ERROR", "perceivedExertion must be between 1 and 10.");
  }
  if (!Number.isInteger(input.restSeconds) || input.restSeconds < 0 || input.restSeconds > 3600) {
    throw new DomainError("VALIDATION_ERROR", "restSeconds must be an integer between 0 and 3600.");
  }
  return Object.freeze({ ...input });
}

/**
 * This gate does not diagnose or decide clinical suitability.
 * It prevents publication when a reported concern has not received trainer review.
 */
export function assertSessionReadyForPublication(session: TrainingSession): void {
  if (!["adult", "kids"].includes(session.audience) ||
      !["strength", "functional", "mobility", "conditioning"].includes(session.modality) ||
      !["not_required", "pending", "reviewed"].includes(session.safetyReview) ||
      typeof session.supervised !== "boolean" ||
      typeof session.unresolvedPainOrRestrictionReport !== "boolean") {
    throw new DomainError("VALIDATION_ERROR", "Training session contains an invalid audience, modality or safety status.");
  }
  if (!Array.isArray(session.exercises) || session.exercises.length === 0) {
    throw new DomainError("VALIDATION_ERROR", "A training session must contain at least one exercise.");
  }
  session.exercises.forEach(validateExercisePrescription);

  if (session.audience === "kids" && !session.supervised) {
    throw new DomainError("VALIDATION_ERROR", "Kids sessions must be supervised.");
  }
  if (session.unresolvedPainOrRestrictionReport && session.safetyReview !== "reviewed") {
    throw new DomainError("APPROVAL_REQUIRED", "A reported pain, injury or restriction requires trainer review before publication.");
  }
  if (session.audience === "kids" && session.safetyReview === "pending") {
    throw new DomainError("APPROVAL_REQUIRED", "Kids session requires completion of its safety review.");
  }
}
