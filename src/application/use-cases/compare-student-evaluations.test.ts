import test from "node:test";
import assert from "node:assert/strict";
import { CompareStudentEvaluations, type EvaluationReadPort } from "./compare-student-evaluations.js";
import type { StudentEvaluation } from "../../domain/evaluation.js";
import { DomainError } from "../../domain/errors.js";

const previous: StudentEvaluation = {
  evaluationId: "eval-1", studentKey: "student-1", kind: "online", measuredAt: "2026-10-01T10:00:00Z",
  measurements: [{ metric: "weight", value: { value: 80, source: "mfit_mcp", confidence: "observed", observedAt: "2026-10-01T10:00:00Z", completeness: "complete" }, unit: "kg" }],
};
const current: StudentEvaluation = {
  ...previous, evaluationId: "eval-2", measuredAt: "2026-11-01T10:00:00Z",
  measurements: [{ ...previous.measurements[0]!, value: { ...previous.measurements[0]!.value, value: 78, observedAt: "2026-11-01T10:00:00Z" } }],
};

test("loads both evaluations within tenant/student scope and compares them", async () => {
  const calls: string[] = [];
  const port: EvaluationReadPort = { getEvaluation: async (tenant, student, id) => {
    calls.push(`${tenant}:${student}:${id}`);
    return id === "eval-1" ? previous : current;
  }};
  const result = await new CompareStudentEvaluations(port).execute({
    tenantId: "tenant-1", studentKey: "student-1", previousEvaluationId: "eval-1", currentEvaluationId: "eval-2",
  });
  assert.equal(result.measurements[0]?.delta, -2);
  assert.deepEqual(calls.sort(), ["tenant-1:student-1:eval-1", "tenant-1:student-1:eval-2"]);
});

test("returns a typed not-found error when either evaluation is missing", async () => {
  const port: EvaluationReadPort = { getEvaluation: async () => null };
  await assert.rejects(
    () => new CompareStudentEvaluations(port).execute({ tenantId: "t", studentKey: "s", previousEvaluationId: "a", currentEvaluationId: "b" }),
    (error: unknown) => error instanceof DomainError && error.code === "NOT_FOUND",
  );
});
