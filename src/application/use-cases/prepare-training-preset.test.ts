import test from "node:test";
import assert from "node:assert/strict";
import { PrepareTrainingPreset } from "./prepare-training-preset.js";

const useCase = new PrepareTrainingPreset();
const base = {
  presetId: "traditional-3x12", exerciseName: "Leg press",
  audience: "adult" as const, experience: "beginner" as const,
  reportedPainOrRestriction: false, techniqueValidated: true,
};

test("prepares a standard preset draft for trainer review", () => {
  const result = useCase.execute(base);
  assert.equal(result.status, "ready_for_trainer_review");
  assert.equal(result.draft.sets.length, 3);
  assert.equal(result.draft.requiresTrainerReview, false);
});

test("rejects advanced intensifiers for beginners and Kids", () => {
  assert.throws(() => useCase.execute({ ...base, presetId: "drop-set-single" }), { code: "UNSUPPORTED_OPERATION" });
  assert.throws(() => useCase.execute({ ...base, presetId: "drop-set-single", experience: "advanced", audience: "kids" }), { code: "UNSUPPORTED_OPERATION" });
});

test("blocks advanced intensification when pain or restriction is reported", () => {
  const result = useCase.execute({
    ...base, presetId: "drop-set-single", experience: "advanced",
    reportedPainOrRestriction: true,
  });
  assert.equal(result.status, "blocked_pending_assessment");
  assert.ok(result.riskFlags.includes("reported_pain_or_restriction"));
});

test("keeps basic preset for review while flagging pain and unvalidated technique", () => {
  const result = useCase.execute({ ...base, reportedPainOrRestriction: true, techniqueValidated: false });
  assert.equal(result.status, "ready_for_trainer_review");
  assert.equal(result.riskFlags.length, 2);
});

test("rejects invalid audience or preset mismatch", () => {
  assert.throws(() => useCase.execute({ ...base, presetId: "double-progression-3x8-12", audience: "kids" }), { code: "UNSUPPORTED_OPERATION" });
  assert.throws(() => useCase.execute({ ...base, experience: "expert" as never }), { code: "VALIDATION_ERROR" });
});
