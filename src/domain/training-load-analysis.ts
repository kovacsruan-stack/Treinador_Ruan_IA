import { DomainError, assertNonEmptyString } from "./errors.js";

export interface SessionLoadRecord {
  readonly sessionId: string;
  readonly studentKey: string;
  readonly completedAt: string;
  readonly durationMinutes: number;
  readonly sessionRpe: number;
}

export interface WeeklyTrainingLoad {
  readonly weekStart: string;
  readonly completedSessions: number;
  readonly totalLoad: number;
  readonly meanDailyLoad: number;
  readonly standardDeviation: number;
  readonly monotony: number | null;
  readonly strain: number | null;
  readonly interpretation: "descriptive_only";
}

export interface TrainingLoadAnalysis {
  readonly studentKey: string;
  readonly weeks: readonly WeeklyTrainingLoad[];
  readonly excludedRecords: readonly { readonly sessionId: string; readonly reason: string }[];
  readonly limitations: readonly string[];
}

/** ISO week starts Monday, calculated in UTC to avoid machine-local timezone drift. */
function startOfUtcWeek(timestamp: number): string {
  const date = new Date(timestamp);
  const day = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - day);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString().slice(0, 10);
}

/**
 * Aggregates session-RPE load (duration × session RPE) by UTC week.
 * Monotony and strain are descriptive monitoring metrics, not diagnostic thresholds or
 * stand-alone injury predictors. Missing days are treated as zero only inside a week
 * containing at least one valid completed session.
 */
export function analyzeTrainingLoad(records: readonly SessionLoadRecord[]): TrainingLoadAnalysis {
  const ids = new Set<string>();
  const groups = new Map<string, { studentKey: string; days: Map<string, number>; count: number }>();
  const excludedRecords: { sessionId: string; reason: string }[] = [];
  let studentKey: string | undefined;

  for (const record of records) {
    assertNonEmptyString(record.sessionId, "sessionId");
    assertNonEmptyString(record.studentKey, "studentKey");
    if (ids.has(record.sessionId)) throw new DomainError("VALIDATION_ERROR", `Duplicate sessionId: ${record.sessionId}.`);
    ids.add(record.sessionId);
    if (studentKey !== undefined && studentKey !== record.studentKey) {
      throw new DomainError("VALIDATION_ERROR", "Training load analysis accepts one student at a time.");
    }
    studentKey = record.studentKey;
    const timestamp = Date.parse(record.completedAt);
    if (!Number.isFinite(timestamp)) {
      excludedRecords.push({ sessionId: record.sessionId, reason: "invalid_completed_at" });
      continue;
    }
    if (!Number.isFinite(record.durationMinutes) || record.durationMinutes <= 0 || record.durationMinutes > 1440 ||
        !Number.isFinite(record.sessionRpe) || record.sessionRpe < 0 || record.sessionRpe > 10) {
      excludedRecords.push({ sessionId: record.sessionId, reason: "invalid_duration_or_session_rpe" });
      continue;
    }
    const date = new Date(timestamp).toISOString().slice(0, 10);
    const weekStart = startOfUtcWeek(timestamp);
    const group = groups.get(weekStart) ?? { studentKey: record.studentKey, days: new Map<string, number>(), count: 0 };
    group.days.set(date, (group.days.get(date) ?? 0) + record.durationMinutes * record.sessionRpe);
    group.count += 1;
    groups.set(weekStart, group);
  }

  const weeks = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([weekStart, group]) => {
    const weekDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${weekStart}T00:00:00.000Z`);
      date.setUTCDate(date.getUTCDate() + index);
      return group.days.get(date.toISOString().slice(0, 10)) ?? 0;
    });
    const totalLoad = weekDays.reduce((sum, value) => sum + value, 0);
    const meanDailyLoad = totalLoad / 7;
    const variance = weekDays.reduce((sum, value) => sum + (value - meanDailyLoad) ** 2, 0) / 7;
    const standardDeviation = Math.sqrt(variance);
    const monotony = standardDeviation === 0 ? null : meanDailyLoad / standardDeviation;
    return Object.freeze({
      weekStart, completedSessions: group.count, totalLoad,
      meanDailyLoad: Number(meanDailyLoad.toFixed(2)),
      standardDeviation: Number(standardDeviation.toFixed(2)),
      monotony: monotony === null ? null : Number(monotony.toFixed(2)),
      strain: monotony === null ? null : Number((totalLoad * monotony).toFixed(2)),
      interpretation: "descriptive_only" as const,
    });
  });

  return Object.freeze({
    studentKey: studentKey ?? "",
    weeks: Object.freeze(weeks),
    excludedRecords: Object.freeze(excludedRecords.map((item) => Object.freeze(item))),
    limitations: Object.freeze([
      "Carga sessão-RPE = duração em minutos × PSE da sessão; depende de autorrelato consistente.",
      "Semanas são agrupadas em UTC e dias sem sessão são zero apenas dentro de semanas com dados.",
      "Monotonia e strain são descritores históricos; não diagnosticam fadiga, risco de lesão ou prontidão.",
      "Não comparar diretamente alunos, modalidades ou escalas de PSE diferentes sem padronização.",
    ]),
  });
}
