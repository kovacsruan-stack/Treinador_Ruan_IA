import { DomainError, assertNonEmptyString } from "./errors.js";
import { createFact, type Fact } from "./provenance.js";

export type StudentStatus = "active" | "inactive" | "unknown";

export interface StudentReference {
  readonly displayName: string;
  readonly status: StudentStatus;
  readonly provider: "mfit";
}

export function createStudentReference(input: StudentReference): StudentReference {
  assertNonEmptyString(input.displayName, "student.displayName");
  if (input.displayName.trim().length > 200 ||
      !["active", "inactive", "unknown"].includes(input.status) ||
      input.provider !== "mfit") {
    throw new DomainError("VALIDATION_ERROR", "Student reference contains invalid provider, status or display name.");
  }
  return Object.freeze({ displayName: input.displayName.trim(), status: input.status, provider: "mfit" });
}

export interface ActivityWindow {
  readonly from: string;
  readonly to: string;
}

export interface ActivitySnapshot {
  readonly window: ActivityWindow;
  /** Null means the source did not provide a trustworthy value; it is never coerced to zero. */
  readonly completedSessions: Fact<number> | null;
  readonly lastRecordedSessionDate: Fact<string | null> | null;
  readonly completeness: "complete" | "partial" | "unknown";
  readonly limitations: readonly string[];
}

export function validateActivityWindow(window: ActivityWindow): ActivityWindow {
  assertNonEmptyString(window.from, "window.from");
  assertNonEmptyString(window.to, "window.to");
  const from = Date.parse(window.from);
  const to = Date.parse(window.to);
  if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) {
    throw new DomainError("VALIDATION_ERROR", "Activity window must contain valid dates in ascending order.");
  }
  return Object.freeze({ from: window.from, to: window.to });
}

function validateDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year!, month! - 1, day!);
  date.setUTCHours(0, 0, 0, 0);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month! - 1 && date.getUTCDate() === day;
}

export function createActivitySnapshot(input: ActivitySnapshot): ActivitySnapshot {
  if (!input || !["complete", "partial", "unknown"].includes(input.completeness)) {
    throw new DomainError("VALIDATION_ERROR", "Activity snapshot completeness is invalid.");
  }
  const window = validateActivityWindow(input.window);
  if (!Array.isArray(input.limitations) || input.limitations.length > 20 ||
      input.limitations.some((item) => typeof item !== "string" || item.trim().length === 0 || item.length > 300)) {
    throw new DomainError("VALIDATION_ERROR", "Activity snapshot limitations must be up to 20 non-empty strings of at most 300 characters.");
  }

  const completedSessions = input.completedSessions === null
    ? null
    : createFact(input.completedSessions.value, input.completedSessions.source, input.completedSessions.confidence,
      input.completedSessions.observedAt, input.completedSessions.completeness);
  if (completedSessions && (!Number.isSafeInteger(completedSessions.value) || completedSessions.value < 0)) {
    throw new DomainError("VALIDATION_ERROR", "completedSessions must be a non-negative safe integer.");
  }

  let lastRecordedSessionDate: Fact<string | null> | null = null;
  if (input.lastRecordedSessionDate !== null) {
    const fact = input.lastRecordedSessionDate;
    if (fact.value !== null && (typeof fact.value !== "string" || !validateDateOnly(fact.value))) {
      throw new DomainError("VALIDATION_ERROR", "lastRecordedSessionDate must be null or a valid YYYY-MM-DD date.");
    }
    lastRecordedSessionDate = createFact(fact.value, fact.source, fact.confidence, fact.observedAt, fact.completeness);
  }

  return Object.freeze({
    window,
    completedSessions,
    lastRecordedSessionDate,
    completeness: input.completeness,
    limitations: Object.freeze([...input.limitations]),
  });
}

export function describeActivityAbsence(snapshot: ActivitySnapshot): string {
  if (snapshot.completedSessions === null) {
    return "Não há um valor confiável de sessões concluídas no período consultado.";
  }
  if (snapshot.completedSessions.value === 0) {
    return "Não foram encontrados registros de sessões concluídas no período consultado. Isso não comprova ausência de atividade fora do MFIT.";
  }
  return `Foram encontrados ${snapshot.completedSessions.value} registros de sessões concluídas no período consultado.`;
}
