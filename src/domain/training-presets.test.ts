import test from "node:test";
import assert from "node:assert/strict";
import { buildMfitPresetDraft, getTrainingPreset, listTrainingPresets } from "./training-presets.js";

test("includes standard 3x12 and advanced intensifier presets", () => {
  const standard = getTrainingPreset("traditional-3x12");
  assert.equal(standard.defaultSets[0]?.sets, 3);
  assert.equal(standard.defaultSets[0]?.reps, "12");
  assert.ok(getTrainingPreset("drop-set-single").requiresTrainerReview);
  assert.ok(getTrainingPreset("rest-pause").requiresTrainerReview);
});

test("filters Kids presets to age-appropriate non-intensifier options", () => {
  const presets = listTrainingPresets({ audience: "kids" });
  assert.ok(presets.length > 0);
  assert.ok(presets.every((preset) => preset.audience.includes("kids")));
  assert.ok(presets.every((preset) => !["intensifier", "superset", "density"].includes(preset.category)));
  assert.ok(!presets.some((preset) => preset.id.startsWith("drop-set") || preset.id === "rest-pause"));
});

test("omits advanced presets when requested", () => {
  assert.ok(listTrainingPresets({ includeAdvanced: false }).every((preset) => preset.difficulty !== "advanced"));
});

test("builds a human-readable MFIT draft without pretending it is a provider DTO", () => {
  const draft = buildMfitPresetDraft("drop-set-single", "Cadeira extensora");
  assert.equal(draft.exerciseName, "Cadeira extensora");
  assert.equal(draft.sets.length, 2);
  assert.match(draft.sets[1]?.notes ?? "", /Redução sugerida de 20%/);
  assert.match(draft.observation, /Drop set simples/);
  assert.equal(draft.requiresTrainerReview, true);
  assert.throws(() => buildMfitPresetDraft("not-found", "Agachamento"));
  assert.throws(() => buildMfitPresetDraft("traditional-3x12", " "));
});

test("returns immutable preset catalog structures", () => {
  const preset = getTrainingPreset("traditional-3x12");
  assert.equal(Object.isFrozen(preset), true);
  assert.equal(Object.isFrozen(preset.defaultSets), true);
  assert.throws(() => getTrainingPreset(""));
});
