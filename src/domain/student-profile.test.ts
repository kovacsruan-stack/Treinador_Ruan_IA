import test from "node:test";
import assert from "node:assert/strict";
import { assessProfileCompleteness } from "./student-profile.js";

test("calculates completeness without counting not-applicable fields", () => {
  const result = assessProfileCompleteness([
    { key: "goal", label: "Objetivo", status: "present", requiredFor: ["training"] },
    { key: "restrictions", label: "Restrições", status: "not_assessed", requiredFor: ["safety"] },
    { key: "measurements", label: "Medidas", status: "missing", requiredFor: ["progress"] },
    { key: "equipment", label: "Equipamento", status: "not_applicable", requiredFor: [] },
  ]);
  assert.equal(result.total, 3);
  assert.equal(result.present, 1);
  assert.equal(result.percentage, 33);
  assert.equal(result.notApplicable, 1);
});

test("returns null percentage when there are no applicable fields", () => {
  const result = assessProfileCompleteness([
    { key: "none", label: "Não aplicável", status: "not_applicable", requiredFor: [] },
  ]);
  assert.equal(result.percentage, null);
});
