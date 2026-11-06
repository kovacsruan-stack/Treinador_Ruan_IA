import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";
import {
  buildDashboardSnapshot,
  createDailyOperationalSummary,
  type DailyOperationalSummary,
  type DashboardSnapshot,
} from "../../domain/operational-intelligence.js";
import type { FollowUpTaskRepository } from "../ports/follow-up-task-repository.js";
import type { OperationalAlertRepository } from "../ports/operational-alert-repository.js";

export interface GetOperationalDashboardInput {
  readonly workspaceId: string;
  readonly generatedAt: string;
  readonly summaryDate: string;
  readonly freshness: DashboardSnapshot["dataFreshness"];
}

export interface OperationalDashboardResult {
  readonly dashboard: DashboardSnapshot;
  readonly dailySummary: DailyOperationalSummary;
}

export class GetOperationalDashboard {
  public constructor(
    private readonly tasks: FollowUpTaskRepository,
    private readonly alerts: OperationalAlertRepository,
  ) {}

  public async execute(input: GetOperationalDashboardInput): Promise<OperationalDashboardResult> {
    assertNonEmptyString(input.workspaceId, "workspaceId");
    if (!isValidUtcTimestamp(input.generatedAt)) {
      throw new DomainError("VALIDATION_ERROR", "generatedAt must be a valid UTC ISO-8601 timestamp.");
    }
    // Independent reads are safe to parallelize; both repositories must enforce workspace scope.
    const [tasks, alerts] = await Promise.all([
      this.tasks.listOpen(input.workspaceId),
      this.alerts.listActive(input.workspaceId),
    ]);
    for (const task of tasks) {
      if (task.workspaceId !== input.workspaceId || task.status !== "open") {
        throw new DomainError("VALIDATION_ERROR", "Task repository returned a record outside the requested scope.");
      }
    }
    for (const alert of alerts) {
      if (alert.workspaceId !== input.workspaceId) {
        throw new DomainError("VALIDATION_ERROR", "Alert repository returned a record outside the requested scope.");
      }
    }
    const dashboard = buildDashboardSnapshot(
      input.workspaceId, tasks, alerts, input.generatedAt, input.freshness,
    );
    return Object.freeze({
      dashboard,
      dailySummary: createDailyOperationalSummary(dashboard, input.summaryDate),
    });
  }
}
