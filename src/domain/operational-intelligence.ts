import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "./errors.js";
import { createFollowUpTask, type FollowUpTask } from "./follow-up-task.js";
import type { ActivitySnapshot } from "./student.js";

export type OperationalAlertKind = "frequency_review" | "evaluation_review" | "overdue_task" | "data_freshness";
export type OperationalAlertSeverity = "info" | "warning" | "critical";

export interface OperationalAlert {
  readonly id: string;
  readonly workspaceId: string;
  readonly studentKey?: string;
  readonly kind: OperationalAlertKind;
  readonly severity: OperationalAlertSeverity;
  readonly title: string;
  readonly explanation: string;
  readonly generatedAt: string;
  readonly sourceWindow?: { readonly from: string; readonly to: string };
  readonly requiresHumanReview: true;
}

export interface FrequencyAlertPolicy {
  readonly minimumSessions: number;
  readonly windowDays: number;
  readonly severity: OperationalAlertSeverity;
}

export function createFrequencyAlert(
  workspaceId: string,
  studentKey: string,
  snapshot: ActivitySnapshot,
  policy: FrequencyAlertPolicy,
  generatedAt: string,
): OperationalAlert | null {
  assertNonEmptyString(workspaceId, "workspaceId");
  assertNonEmptyString(studentKey, "studentKey");
  if (!isValidUtcTimestamp(generatedAt)) throw new DomainError("VALIDATION_ERROR", "generatedAt must be UTC ISO-8601.");
  if (!Number.isInteger(policy.minimumSessions) || policy.minimumSessions < 0 ||
      !Number.isInteger(policy.windowDays) || policy.windowDays < 1 || policy.windowDays > 366 ||
      !["info", "warning", "critical"].includes(policy.severity)) {
    throw new DomainError("VALIDATION_ERROR", "Frequency alert policy is invalid.");
  }
  if (snapshot.completeness !== "complete" || snapshot.completedSessions === null ||
      snapshot.completedSessions.completeness !== "complete") return null;

  const from = Date.parse(snapshot.window.from);
  const to = Date.parse(snapshot.window.to);
  const days = (to - from) / 86_400_000;
  if (days < policy.windowDays - 1 || days > policy.windowDays + 1) return null;
  if (snapshot.completedSessions.value >= policy.minimumSessions) return null;

  return Object.freeze({
    id: `frequency:${workspaceId}:${studentKey}:${snapshot.window.from}:${snapshot.window.to}`,
    workspaceId, studentKey, kind: "frequency_review", severity: policy.severity,
    title: "Revisar frequência registrada",
    explanation: `Foram encontrados ${snapshot.completedSessions.value} registros no período completo consultado; o parâmetro configurado é ${policy.minimumSessions}.`,
    generatedAt, sourceWindow: Object.freeze({ ...snapshot.window }), requiresHumanReview: true,
  });
}

export interface DashboardSnapshot {
  readonly workspaceId: string;
  readonly generatedAt: string;
  readonly openTasks: number;
  readonly overdueTasks: number;
  readonly alertsBySeverity: Readonly<Record<OperationalAlertSeverity, number>>;
  readonly studentsWithAlerts: number;
  readonly dataFreshness: "fresh" | "stale" | "unknown";
}

export function buildDashboardSnapshot(
  workspaceId: string,
  tasks: readonly FollowUpTask[],
  alerts: readonly OperationalAlert[],
  generatedAt: string,
  freshness: DashboardSnapshot["dataFreshness"],
): DashboardSnapshot {
  assertNonEmptyString(workspaceId, "workspaceId");
  if (!isValidUtcTimestamp(generatedAt)) throw new DomainError("VALIDATION_ERROR", "generatedAt must be UTC ISO-8601.");
  if (!["fresh", "stale", "unknown"].includes(freshness)) throw new DomainError("VALIDATION_ERROR", "Freshness is invalid.");
  const seenTasks = new Set<string>();
  let openTasks = 0;
  let overdueTasks = 0;
  for (const task of tasks) {
    createFollowUpTask(task);
    if (task.workspaceId !== workspaceId) throw new DomainError("VALIDATION_ERROR", "Dashboard cannot mix workspaces.");
    if (seenTasks.has(task.id)) throw new DomainError("CONFLICT", `Duplicate task: ${task.id}.`);
    seenTasks.add(task.id);
    if (task.status === "open") {
      openTasks += 1;
      if (Date.parse(task.dueAt) < Date.parse(generatedAt)) overdueTasks += 1;
    }
  }
  const counts: Record<OperationalAlertSeverity, number> = { info: 0, warning: 0, critical: 0 };
  const students = new Set<string>();
  const alertIds = new Set<string>();
  for (const alert of alerts) {
    assertNonEmptyString(alert.id, "alert.id");
    assertNonEmptyString(alert.title, "alert.title");
    assertNonEmptyString(alert.explanation, "alert.explanation");
    if (alert.studentKey !== undefined) assertNonEmptyString(alert.studentKey, "alert.studentKey");
    if (!isValidUtcTimestamp(alert.generatedAt) ||
        !["frequency_review", "evaluation_review", "overdue_task", "data_freshness"].includes(alert.kind) ||
        !["info", "warning", "critical"].includes(alert.severity) || alert.requiresHumanReview !== true) {
      throw new DomainError("VALIDATION_ERROR", "Dashboard alert is invalid.");
    }
    if (alert.workspaceId !== workspaceId) throw new DomainError("VALIDATION_ERROR", "Dashboard cannot mix workspaces.");
    if (alertIds.has(alert.id)) throw new DomainError("CONFLICT", `Duplicate alert: ${alert.id}.`);
    alertIds.add(alert.id);
    counts[alert.severity] += 1;
    if (alert.studentKey) students.add(alert.studentKey);
  }
  return Object.freeze({
    workspaceId, generatedAt, openTasks, overdueTasks,
    alertsBySeverity: Object.freeze(counts), studentsWithAlerts: students.size, dataFreshness: freshness,
  });
}

export interface DailyOperationalSummary {
  readonly workspaceId: string;
  readonly summaryDate: string;
  readonly generatedAt: string;
  readonly dashboard: DashboardSnapshot;
  readonly highlights: readonly string[];
  readonly requiresReview: true;
  readonly delivery: "internal_only";
}

export function createDailyOperationalSummary(
  dashboard: DashboardSnapshot,
  summaryDate: string,
): DailyOperationalSummary {
  assertNonEmptyString(summaryDate, "summaryDate");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(summaryDate)) {
    throw new DomainError("VALIDATION_ERROR", "summaryDate must be a valid YYYY-MM-DD date.");
  }
  const [year, month, day] = summaryDate.split("-").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year!, month! - 1, day!);
  date.setUTCHours(0, 0, 0, 0);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month! - 1 || date.getUTCDate() !== day) {
    throw new DomainError("VALIDATION_ERROR", "summaryDate must be a valid YYYY-MM-DD date.");
  }
  const highlights: string[] = [];
  if (dashboard.overdueTasks > 0) highlights.push(`${dashboard.overdueTasks} tarefa(s) vencida(s) exigem revisão.`);
  if (dashboard.alertsBySeverity.critical > 0) highlights.push(`${dashboard.alertsBySeverity.critical} alerta(s) crítico(s) exigem revisão.`);
  if (dashboard.alertsBySeverity.warning > 0) highlights.push(`${dashboard.alertsBySeverity.warning} alerta(s) de atenção.`);
  if (dashboard.dataFreshness !== "fresh") highlights.push("Os dados não estão confirmados como atualizados; valide a integração antes de decidir.");
  if (highlights.length === 0) highlights.push("Nenhuma pendência crítica foi identificada nos dados disponíveis.");
  return Object.freeze({
    workspaceId: dashboard.workspaceId, summaryDate, generatedAt: dashboard.generatedAt,
    dashboard, highlights: Object.freeze(highlights), requiresReview: true, delivery: "internal_only",
  });
}
