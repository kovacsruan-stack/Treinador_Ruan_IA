import test from "node:test";
import assert from "node:assert/strict";
import { summarizeWeeklyTraining, validateTrainingPlan, type TrainingPlan } from "./training-plan.js";

const session = {
  audience: "adult" as const,
  modality: "strength" as const,
  exercises: [
    { exerciseName: "Agachamento", sets: 3, repetitions: 10, restSeconds: 60 },
    { exerciseName: "Remada", sets: 3, repetitions: 12, restSeconds: 60 },
  ],
  supervised: true,
  safetyReview: "reviewed" as const,
  unresolvedPainOrRestrictionReport: false,
};

const plan: TrainingPlan = {
  planId: "plan-synthetic",
  title: "Plano sintético",
  startDate: "2026-11-01",
  endDate: "2026-11-30",
  sessions: [
    { sessionId: "a", weekday: "monday", session },
    { sessionId: "b", weekday: "thursday", session: { ...session, exercises: [session.exercises[0]!] } },
  ],
};

test("summarizes prescribed weekly sets by exercise", () => {
  const result = summarizeWeeklyTraining(plan);
  assert.equal(result.scheduledSessions, 2);
  assert.equal(result.totalPrescribedSets, 9);
  assert.equal(result.exercises.find((item) => item.exerciseName === "Agachamento")?.weeklySets, 6);
});

test("rejects duplicate scheduled session identifiers", () => {
  assert.throws(() => validateTrainingPlan({
    ...plan,
    sessions: [plan.sessions[0]!, { ...plan.sessions[1]!, sessionId: "a" }],
  }));
});

test("rejects unsafe Kids plan without supervision", () => {
  const kidsSession = {
    ...session,
    audience: "kids" as const,
    supervised: false,
  };
  assert.throws(() => validateTrainingPlan({
    ...plan,
    sessions: [{ sessionId: "kids-1", weekday: "monday", session: kidsSession }],
  }));
});

test("rejects impossible calendar dates and invalid weekdays", () => {
  assert.throws(() => validateTrainingPlan({ ...plan, startDate: "2026-02-30" }));
  assert.throws(() => validateTrainingPlan({ ...plan, sessions: [{ ...plan.sessions[0]!, weekday: "funday" as never }] }));
});

test("returns a deeply frozen copy without freezing caller-owned input", () => {
  const result = validateTrainingPlan(plan);
  assert.notEqual(result, plan);
  assert.notEqual(result.sessions[0]!.session.exercises[0], plan.sessions[0]!.session.exercises[0]);
  assert.equal(Object.isFrozen(result.sessions[0]!.session.exercises[0]), true);
  assert.equal(Object.isFrozen(plan.sessions[0]!.session.exercises[0]), false);
});
