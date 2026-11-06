import test from "node:test";
import assert from "node:assert/strict";
import { DomainError } from "../../domain/errors.js";
import { reconcileMfitTrainingViews, type MfitTrainingView } from "./reconcile-mfit-training-views.js";

const complete = (references: string[], observedAt = "2026-11-06T20:00:00.000Z"): MfitTrainingView => ({
  plans: references.map((reference) => ({ reference })),
  completeness: "complete",
  observedAt,
});

test("recognizes identical complete MFIT projections", () => {
  const result = reconcileMfitTrainingViews(complete(["plan-a", "plan-b"]), complete(["plan-b", "plan-a"]));
  assert.equal(result.status, "consistent");
  assert.deepEqual(result.overviewOnly, []);
  assert.deepEqual(result.listOnly, []);
  assert.equal(result.overviewCount, 2);
  assert.equal(result.listCount, 2);
});

test("reports divergent complete projections without selecting a source as truth", () => {
  const result = reconcileMfitTrainingViews(complete([]), complete(["plan-a", "plan-b"]));
  assert.equal(result.status, "divergent");
  assert.deepEqual(result.overviewOnly, []);
  assert.deepEqual(result.listOnly, ["plan-a", "plan-b"]);
  assert.match(result.explanation, /não altere planos automaticamente/);
});

test("does not interpret a partial empty response as authoritative absence", () => {
  const partial: MfitTrainingView = { ...complete([]), completeness: "partial" };
  const result = reconcileMfitTrainingViews(partial, complete(["plan-a"]));
  assert.equal(result.status, "inconclusive");
  assert.equal(result.overviewCount, null);
  assert.equal(result.listCount, 1);
  assert.deepEqual(result.listOnly, []);
});

test("does not interpret unknown completeness as an empty authoritative view", () => {
  const unknown: MfitTrainingView = { ...complete([]), completeness: "unknown" };
  assert.equal(reconcileMfitTrainingViews(unknown, complete([])).status, "inconclusive");
});

test("rejects duplicate references instead of silently deduplicating", () => {
  assert.throws(
    () => reconcileMfitTrainingViews(complete(["plan-a", "plan-a"]), complete(["plan-a"])),
    (error: unknown) => error instanceof DomainError && error.code === "CONFLICT",
  );
});

test("rejects invalid timestamps and references", () => {
  assert.throws(() => reconcileMfitTrainingViews(
    { ...complete([]), observedAt: "2026-11-06T20:00:00" }, complete([]),
  ), /observedAt/);
  assert.throws(() => reconcileMfitTrainingViews(
    { ...complete([]), plans: [{ reference: " " }] }, complete([]),
  ), /reference/);
});
