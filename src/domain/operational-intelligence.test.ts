import test from "node:test";
import assert from "node:assert/strict";
import { buildDashboardSnapshot, createDailyOperationalSummary, createFrequencyAlert, createOperationalAlert } from "./operational-intelligence.js";
import { createFact } from "./provenance.js";
import { createActivitySnapshot } from "./student.js";
import { createFollowUpTask } from "./follow-up-task.js";
const task = createFollowUpTask({
  id: "task-1", workspaceId: "workspace-1", title: "Retornar aluno", dueAt: "2026-11-05T10:00:00.000Z",
  priority: "high", status: "open", source: "trainer", idempotencyKey: "task-1", createdAt: "2026-11-01T10:00:00.000Z",
});
test("frequency alert only emits with complete, comparable period data", () => {
  const snapshot = createActivitySnapshot({
    window: { from: "2026-10-01T00:00:00.000Z", to: "2026-10-31T23:59:59.000Z" },
    completedSessions: createFact(2, "mfit_mcp", "observed", "2026-11-01T00:00:00.000Z", "complete"),
    lastRecordedSessionDate: null, completeness: "complete", limitations: [],
  });
  const alert = createFrequencyAlert("workspace-1", "student-1", snapshot,
    { minimumSessions: 8, windowDays: 31, severity: "warning" }, "2026-11-06T10:00:00.000Z");
  assert.equal(alert?.kind, "frequency_review"); assert.equal(alert?.requiresHumanReview, true);
  assert.equal(createFrequencyAlert("workspace-1", "student-1", { ...snapshot, completeness: "partial" },
    { minimumSessions: 8, windowDays: 31, severity: "warning" }, "2026-11-06T10:00:00.000Z"), null);
});
test("dashboard aggregates workspace-scoped open and overdue tasks", () => {
  const dashboard = buildDashboardSnapshot("workspace-1", [task], [], "2026-11-06T10:00:00.000Z", "fresh");
  assert.equal(dashboard.openTasks, 1); assert.equal(dashboard.overdueTasks, 1);
});
test("dashboard rejects cross-workspace records and duplicate IDs", () => {
  assert.throws(() => buildDashboardSnapshot("workspace-1", [task,
    createFollowUpTask({ ...task, id: "task-2", workspaceId: "workspace-2" })], [],
    "2026-11-06T10:00:00.000Z", "fresh"), /mix workspaces/);
  assert.throws(() => buildDashboardSnapshot("workspace-1", [task, task], [],
    "2026-11-06T10:00:00.000Z", "fresh"), /Duplicate task/);
});
test("daily summary is internal-only and highlights stale data and overdue tasks", () => {
  const dashboard = buildDashboardSnapshot("workspace-1", [task], [], "2026-11-06T10:00:00.000Z", "stale");
  const summary = createDailyOperationalSummary(dashboard, "2026-11-06");
  assert.equal(summary.delivery, "internal_only"); assert.equal(summary.requiresReview, true); assert.equal(summary.highlights.length, 2);
  assert.throws(() => createDailyOperationalSummary(dashboard, "2026-02-30"), /YYYY-MM-DD/);
});

test("validates alert provenance, required review and source window", () => {
  const base = {
    id: "alert-1", workspaceId: "workspace-1", studentKey: "student-1",
    kind: "frequency_review" as const, severity: "warning" as const,
    title: "Revisar frequência", explanation: "Cobertura completa abaixo da meta.",
    generatedAt: "2026-11-06T10:00:00.000Z", requiresHumanReview: true as const,
  };
  assert.throws(() => createOperationalAlert({ ...base, requiresHumanReview: false as never }));
  assert.throws(() => createOperationalAlert({
    ...base, sourceWindow: { from: "2026-11-10", to: "2026-11-01" },
  }));
  assert.equal(createOperationalAlert(base).requiresHumanReview, true);
});
