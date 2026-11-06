import test from "node:test";
import assert from "node:assert/strict";
import { analyzeTrainingLoad, type SessionLoadRecord } from "./training-load-analysis.js";

const records: SessionLoadRecord[] = [
  { sessionId: "s1", studentKey: "a", completedAt: "2026-11-02T10:00:00Z", durationMinutes: 40, sessionRpe: 5 },
  { sessionId: "s2", studentKey: "a", completedAt: "2026-11-04T10:00:00Z", durationMinutes: 50, sessionRpe: 6 },
  { sessionId: "s3", studentKey: "a", completedAt: "2026-11-06T10:00:00Z", durationMinutes: 30, sessionRpe: 4 },
];

test("aggregates session-RPE load into UTC weeks with descriptive monotony and strain", () => {
  const result = analyzeTrainingLoad(records);
  assert.equal(result.weeks.length, 1);
  assert.equal(result.weeks[0]?.weekStart, "2026-11-02");
  assert.equal(result.weeks[0]?.completedSessions, 3);
  assert.equal(result.weeks[0]?.totalLoad, 620);
  assert.ok((result.weeks[0]?.monotony ?? 0) > 0);
  assert.equal(result.weeks[0]?.interpretation, "descriptive_only");
});

test("excludes invalid measurements and reports limitations", () => {
  const result = analyzeTrainingLoad([
    ...records,
    { sessionId: "bad", studentKey: "a", completedAt: "2026-11-05", durationMinutes: -2, sessionRpe: 8 },
  ]);
  assert.deepEqual(result.excludedRecords, [{ sessionId: "bad", reason: "invalid_duration_or_session_rpe" }]);
  assert.ok(result.limitations.length >= 3);
});

test("rejects mixed students and duplicate sessions", () => {
  assert.throws(() => analyzeTrainingLoad([records[0]!, { ...records[1]!, studentKey: "b" }]));
  assert.throws(() => analyzeTrainingLoad([records[0]!, records[0]!]));
});

test("returns null monotony when every day has equal load", () => {
  const week = Array.from({ length: 7 }, (_, day) => ({
    sessionId: `equal-${day}`, studentKey: "a",
    completedAt: new Date(Date.UTC(2026, 10, 2 + day, 10)).toISOString(),
    durationMinutes: 10, sessionRpe: 1,
  }));
  assert.equal(analyzeTrainingLoad(week).weeks[0]?.monotony, null);
});
