import test from "node:test";
import assert from "node:assert/strict";
import { compareEvaluations, type StudentEvaluation } from "./evaluation.js";
import { createFact } from "./provenance.js";

function evaluation(id: string, measuredAt: string, measurements: StudentEvaluation["measurements"]): StudentEvaluation {
  return { evaluationId: id, studentKey: "synthetic-student", kind: "online", measuredAt, measurements };
}

test("compares same-student same-kind metrics and calculates descriptive deltas", () => {
  const previous = evaluation("eval-1", "2026-10-01T10:00:00Z", [
    { metric: "Peso", value: createFact(80, "mfit_mcp", "observed", "2026-10-01T10:00:00Z", "complete"), unit: "kg" },
    { metric: "Cintura", value: createFact(90, "mfit_mcp", "observed", "2026-10-01T10:00:00Z", "complete"), unit: "cm" },
  ]);
  const current = evaluation("eval-2", "2026-11-01T10:00:00Z", [
    { metric: "Peso", value: createFact(79, "mfit_mcp", "observed", "2026-11-01T10:00:00Z", "complete"), unit: "kg" },
    { metric: "Cintura", value: createFact(88, "mfit_mcp", "observed", "2026-11-01T10:00:00Z", "complete"), unit: "cm" },
  ]);
  const result = compareEvaluations(previous, current);
  assert.equal(result.measurements.length, 2);
  assert.equal(result.measurements[0]?.delta, -1);
  assert.equal(result.measurements[1]?.delta, -2);
});

test("excludes missing and mismatched units instead of comparing incompatible values", () => {
  const previous = evaluation("eval-1", "2026-10-01T10:00:00Z", [
    { metric: "Peso", value: createFact(80, "mfit_mcp", "observed", "2026-10-01T10:00:00Z", "complete"), unit: "kg" },
  ]);
  const current = evaluation("eval-2", "2026-11-01T10:00:00Z", [
    { metric: "Peso", value: createFact(180, "mfit_mcp", "observed", "2026-11-01T10:00:00Z", "complete"), unit: "cm" },
    { metric: "Altura", value: createFact(175, "mfit_mcp", "observed", "2026-11-01T10:00:00Z", "complete"), unit: "cm" },
  ]);
  const result = compareEvaluations(previous, current);
  assert.equal(result.measurements.length, 0);
  assert.deepEqual([...result.excludedMetrics].sort(), ["Altura", "Peso"]);
});

test("rejects comparison across students or out-of-order evaluations", () => {
  const first = evaluation("eval-1", "2026-10-01T10:00:00Z", []);
  assert.throws(() => compareEvaluations(first, { ...first, evaluationId: "eval-2", studentKey: "other", measuredAt: "2026-11-01T10:00:00Z" }));
  assert.throws(() => compareEvaluations(first, { ...first, evaluationId: "eval-2", measuredAt: "2026-09-01T10:00:00Z" }));
});

test("does not duplicate a metric in exclusions when units differ", () => {
  const previous = evaluation("eval-1", "2026-10-01T10:00:00Z", [
    { metric: "Peso", value: createFact(80, "mfit_mcp", "observed", "2026-10-01T10:00:00Z", "complete"), unit: "kg" },
  ]);
  const current = evaluation("eval-2", "2026-11-01T10:00:00Z", [
    { metric: "Peso", value: createFact(180, "mfit_mcp", "observed", "2026-11-01T10:00:00Z", "complete"), unit: "cm" },
  ]);
  assert.deepEqual(compareEvaluations(previous, current).excludedMetrics, ["Peso"]);
});
