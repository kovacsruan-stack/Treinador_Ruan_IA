import test from "node:test";
import assert from "node:assert/strict";
import { GetOperationalDashboard } from "./get-operational-dashboard.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";
import type { OperationalAlertRepository } from "../ports/operational-alert-repository.js";
import type { FollowUpTask } from "../../domain/follow-up-task.js";
import type { OperationalAlert } from "../../domain/operational-intelligence.js";

const task: FollowUpTask = {
  id: "task-1", workspaceId: "workspace-1", studentKey: "student-1",
  title: "Revisar adaptação", dueAt: "2026-11-05T10:00:00.000Z",
  priority: "high", status: "open", source: "trainer",
  idempotencyKey: "task-1", createdAt: "2026-11-01T10:00:00.000Z",
};
const alert: OperationalAlert = {
  id: "alert-1", workspaceId: "workspace-1", studentKey: "student-1",
  kind: "frequency_review", severity: "warning", title: "Revisar frequência",
  explanation: "Cobertura completa abaixo da meta configurada.",
  generatedAt: "2026-11-06T09:00:00.000Z", requiresHumanReview: true,
};

function createUseCase(
  tasks: readonly FollowUpTask[] = [task],
  alerts: readonly OperationalAlert[] = [alert],
) {
  const taskRepository: FollowUpTaskRepository = {
    async create() {},
    async findByIdempotencyKey() { return null; },
    async findById() { return null; },
    async listOpen() { return tasks; },
    async update() { return true; },
  };
  const alertRepository: OperationalAlertRepository = {
    async listActive() { return alerts; },
  };
  return new GetOperationalDashboard(taskRepository, alertRepository);
}

test("builds dashboard and internal summary from scoped repositories", async () => {
  const result = await createUseCase().execute({
    workspaceId: "workspace-1", generatedAt: "2026-11-06T10:00:00.000Z",
    summaryDate: "2026-11-06", freshness: "fresh",
  });
  assert.equal(result.dashboard.openTasks, 1);
  assert.equal(result.dashboard.overdueTasks, 1);
  assert.equal(result.dashboard.alertsBySeverity.warning, 1);
  assert.equal(result.dailySummary.delivery, "internal_only");
  assert.equal(result.dailySummary.requiresReview, true);
});

test("rejects records returned outside the requested workspace", async () => {
  const foreignTask = { ...task, workspaceId: "workspace-2" };
  await assert.rejects(
    createUseCase([foreignTask]).execute({
      workspaceId: "workspace-1", generatedAt: "2026-11-06T10:00:00.000Z",
      summaryDate: "2026-11-06", freshness: "fresh",
    }),
    /outside the requested scope/,
  );
  const foreignAlert = { ...alert, workspaceId: "workspace-2" };
  await assert.rejects(
    createUseCase([task], [foreignAlert]).execute({
      workspaceId: "workspace-1", generatedAt: "2026-11-06T10:00:00.000Z",
      summaryDate: "2026-11-06", freshness: "fresh",
    }),
    /outside the requested scope/,
  );
});
