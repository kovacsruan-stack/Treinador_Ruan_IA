import test from "node:test";
import assert from "node:assert/strict";
import { createFact } from "./provenance.js";
import { compareAssessments, validateRemoteAssessment, type RemoteAssessment } from "./remote-assessment.js";

const fact = (value: number) => createFact(value, "student_report", "reported", "2026-11-01T10:00:00.000Z", "complete");
const make = (id: string, date: string, value: number, protocolId = "waist-tape-v1"): RemoteAssessment => ({
  assessmentId: id, studentKey: "student-1", mode: "remote", assessedAt: date,
  assessorId: "owner", consentConfirmed: true,
  limitations: ["medida autorreferida, pode conter erro"],
  metrics: [{ key: "waist", label: "Circunferência da cintura", value: fact(value), unit: "cm", protocolId }],
});

test("validates and freezes remote assessment with explicit limitations", () => {
  const assessment = validateRemoteAssessment(make("a1", "2026-11-01T10:00:00Z", 90));
  assert.equal(Object.isFrozen(assessment), true);
  assert.equal(assessment.mode, "remote");
});

test("rejects assessment without consent and duplicate metrics", () => {
  assert.throws(() => validateRemoteAssessment({ ...make("a1", "2026-11-01T10:00:00Z", 90), consentConfirmed: false }));
  const assessment = make("a1", "2026-11-01T10:00:00Z", 90);
  assert.throws(() => validateRemoteAssessment({ ...assessment, metrics: [assessment.metrics[0]!, assessment.metrics[0]!] }));
});

test("compares only compatible protocols and clearly excludes mismatches", () => {
  const previous = make("a1", "2026-11-01T10:00:00Z", 90);
  const current: RemoteAssessment = {
    ...make("a2", "2026-11-15T10:00:00Z", 88, "waist-tape-v2"),
    metrics: [
      ...make("a2", "2026-11-15T10:00:00Z", 88, "waist-tape-v2").metrics,
      { key: "weight", label: "Peso", value: fact(80), unit: "kg", protocolId: "scale-v1" },
    ],
  };
  const result = compareAssessments(previous, current);
  assert.equal(result.comparable.length, 0);
  assert.equal(result.excluded.find((item) => item.key === "waist")?.reason, "protocol_mismatch");
  assert.equal(result.interpretation, "descriptive_only");
});

test("rejects comparison across students or non-chronological assessments", () => {
  const previous = make("a1", "2026-11-01T10:00:00Z", 90);
  assert.throws(() => compareAssessments(previous, { ...make("a2", "2026-11-15T10:00:00Z", 88), studentKey: "student-2" }));
  assert.throws(() => compareAssessments(previous, make("a2", "2026-10-01T10:00:00Z", 88)));
});
