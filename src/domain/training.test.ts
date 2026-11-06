import test from "node:test";
import assert from "node:assert/strict";
import { assertSessionReadyForPublication, validateExercisePrescription } from "./training.js";

const basicExercise = {
  exerciseName: "Agachamento com peso corporal",
  sets: 3,
  repetitions: 12,
  restSeconds: 60,
};

test("validates training prescription boundaries", () => {
  assert.doesNotThrow(() => validateExercisePrescription(basicExercise));
  assert.throws(() => validateExercisePrescription({ ...basicExercise, sets: 0 }));
  assert.throws(() => validateExercisePrescription({ ...basicExercise, perceivedExertion: 11 }));
  assert.throws(() => validateExercisePrescription({ exerciseName: "Prancha", sets: 2, restSeconds: 30 }));
});

test("requires supervision for kids sessions", () => {
  assert.throws(() => assertSessionReadyForPublication({
    audience: "kids",
    modality: "functional",
    exercises: [basicExercise],
    supervised: false,
    safetyReview: "reviewed",
    unresolvedPainOrRestrictionReport: false,
  }));
});

test("blocks unresolved pain or restriction reports without diagnosing", () => {
  assert.throws(() => assertSessionReadyForPublication({
    audience: "adult",
    modality: "strength",
    exercises: [basicExercise],
    supervised: true,
    safetyReview: "pending",
    unresolvedPainOrRestrictionReport: true,
  }));
});

test("allows reviewed adult session with a reported concern", () => {
  assert.doesNotThrow(() => assertSessionReadyForPublication({
    audience: "adult",
    modality: "strength",
    exercises: [basicExercise],
    supervised: true,
    safetyReview: "reviewed",
    unresolvedPainOrRestrictionReport: true,
  }));
});

test("rejects unknown safety enums instead of allowing publication", () => {
  assert.throws(() => assertSessionReadyForPublication({
    audience: "kids",
    modality: "functional",
    exercises: [basicExercise],
    supervised: true,
    safetyReview: "unreviewed" as never,
    unresolvedPainOrRestrictionReport: false,
  }));
  assert.throws(() => assertSessionReadyForPublication({
    audience: "kids",
    modality: "unknown" as never,
    exercises: [basicExercise],
    supervised: true,
    safetyReview: "reviewed",
    unresolvedPainOrRestrictionReport: false,
  }));
});
