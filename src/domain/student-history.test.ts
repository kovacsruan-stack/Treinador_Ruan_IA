import test from "node:test";
import assert from "node:assert/strict";
import { buildStudentTimeline, createStudentHistoryEvent } from "./student-history.js";
import type { StudentHistoryEvent } from "./student-history.js";
const event = (overrides: Partial<StudentHistoryEvent> = {}): StudentHistoryEvent => createStudentHistoryEvent({
  id: "event-1", workspaceId: "workspace-1", studentKey: "student-1", type: "check_in",
  occurredAt: "2026-11-05T10:00:00.000Z", recordedAt: "2026-11-05T10:01:00.000Z",
  source: "trainer_report", confidence: "reported", completeness: "complete", summary: "Check-in realizado", ...overrides,
});
test("creates immutable history event with provenance", () => {
  const result = event(); assert.equal(result.confidence, "reported"); assert.equal(result.source, "trainer_report"); assert.ok(Object.isFrozen(result));
});
test("sorts timeline newest first without mutating input", () => {
  const older = event({ id: "event-old", occurredAt: "2026-11-04T10:00:00.000Z", recordedAt: "2026-11-04T10:01:00.000Z" });
  const newer = event({ id: "event-new", occurredAt: "2026-11-06T10:00:00.000Z", recordedAt: "2026-11-06T10:01:00.000Z" });
  const source = [older, newer]; const result = buildStudentTimeline(source);
  assert.deepEqual(result.map((item) => item.id), ["event-new", "event-old"]); assert.equal(source[0]?.id, "event-old");
});
test("rejects duplicate IDs and mixed student/workspace timelines", () => {
  assert.throws(() => buildStudentTimeline([event(), event()]), /Duplicate history event/);
  assert.throws(() => buildStudentTimeline([event(), event({ id: "event-2", studentKey: "student-2" })]), /mix students/);
  assert.throws(() => buildStudentTimeline([event(), event({ id: "event-2", workspaceId: "workspace-2" })]), /mix workspaces/);
});
test("rejects invalid timestamps, provenance and oversized summaries", () => {
  assert.throws(() => event({ occurredAt: "2026-02-30T10:00:00.000Z" }), /UTC ISO-8601/);
  assert.throws(() => event({ recordedAt: "2026-11-04T10:00:00.000Z" }), /cannot precede/);
  assert.throws(() => event({ summary: "x".repeat(501) }), /500 characters/);
  assert.throws(() => event({ source: "unknown" as StudentHistoryEvent["source"] }), /provenance/);
});
