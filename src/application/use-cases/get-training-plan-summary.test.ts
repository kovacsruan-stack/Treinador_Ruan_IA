import test from "node:test";
import assert from "node:assert/strict";
import { GetTrainingPlanSummary } from "./get-training-plan-summary.js";
import type { TrainingPlanReadPort } from "../ports/training-plan-read-port.js";
import type { TrainingPlan } from "../../domain/training-plan.js";

const plan: TrainingPlan = {
  planId: "plan-1", title: "Base", startDate: "2026-11-01", endDate: "2026-11-30",
  sessions: [{
    sessionId: "session-1", weekday: "monday",
    session: {
      audience: "adult", modality: "strength", supervised: true, safetyReview: "reviewed",
      unresolvedPainOrRestrictionReport: false,
      exercises: [{ exerciseName: "Agachamento", sets: 3, repetitions: 10, restSeconds: 60 }],
    },
  }],
};

test("returns a validated weekly summary within tenant/student scope", async () => {
  let scope = "";
  const port: TrainingPlanReadPort = { getPlan: async (tenant, student) => {
    scope = `${tenant}:${student}`;
    return plan;
  }};
  const result = await new GetTrainingPlanSummary(port).execute("tenant-1", "student-1", "plan-1");
  assert.equal(scope, "tenant-1:student-1");
  assert.equal(result.weekly.totalPrescribedSets, 3);
});

test("rejects plans missing from the requested scope", async () => {
  const port: TrainingPlanReadPort = { getPlan: async () => null };
  await assert.rejects(() => new GetTrainingPlanSummary(port).execute("tenant-1", "student-1", "missing"));
});
