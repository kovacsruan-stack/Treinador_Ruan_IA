import test from "node:test";
import assert from "node:assert/strict";
import { summarizeTrainingMonitoring, validateClientManagementEvent, type SessionFeedback } from "./client-monitoring.js";

const sessions: SessionFeedback[] = [
  { sessionId: "s1", studentKey: "student-1", planned: true, completed: true, durationMinutes: 45, sessionRpe: 6, reportedPainOrConcern: false, recordedAt: "2026-11-01T10:00:00Z" },
  { sessionId: "s2", studentKey: "student-1", planned: true, completed: false, reportedPainOrConcern: false, recordedAt: "2026-11-03T10:00:00Z" },
  { sessionId: "s3", studentKey: "student-1", planned: true, completed: true, reportedPainOrConcern: true, recordedAt: "2026-11-05T10:00:00Z" },
];

test("summarizes adherence and computes session load only with complete inputs", () => {
  const result = summarizeTrainingMonitoring(sessions);
  assert.equal(result.plannedSessions, 3);
  assert.equal(result.completedSessions, 2);
  assert.equal(result.adherencePercentage, 67);
  assert.deepEqual(result.sessionLoads, [{ sessionId: "s1", load: 270 }]);
  assert.deepEqual(result.sessionsWithoutLoad, ["s3"]);
  assert.equal(result.safetyReviewRecommended, true);
  assert.equal(result.interpretation, "descriptive_only");
});

test("returns null adherence when no sessions were planned", () => {
  assert.equal(summarizeTrainingMonitoring([]).adherencePercentage, null);
});

test("rejects invalid RPE, duplicate sessions and impossible completion flags", () => {
  assert.throws(() => summarizeTrainingMonitoring([{ ...sessions[0]!, sessionRpe: 11 }]));
  assert.throws(() => summarizeTrainingMonitoring([sessions[0]!, sessions[0]!]));
  assert.throws(() => summarizeTrainingMonitoring([{ ...sessions[0]!, planned: false }]));
});

test("validates client events and provenance", () => {
  const event = validateClientManagementEvent({
    eventId: "evt-1", workspaceId: "workspace-1", studentKey: "student-1",
    type: "check_in_answered", occurredAt: "2026-11-06T10:00:00Z", source: "student_report",
  });
  assert.equal(event.type, "check_in_answered");
  assert.throws(() => validateClientManagementEvent({
    eventId: "evt-2", workspaceId: "", studentKey: "student-1",
    type: "check_in_answered", occurredAt: "invalid", source: "student_report",
  }));
});
