import { DomainError, assertNonEmptyString } from "./errors.js";
import type { Fact } from "./provenance.js";

export type StudentStatus = "active" | "inactive" | "unknown";

export interface StudentReference {
  readonly displayName: string;
  readonly status: StudentStatus;
  readonly provider: "mfit";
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

export function createActivitySnapshot(input: ActivitySnapshot): ActivitySnapshot {
  validateActivityWindow(input.window);
  if (input.completedSessions && (!Number.isInteger(input.completedSessions.value) || input.completedSessions.value < 0)) {
    throw new DomainError("VALIDATION_ERROR", "completedSessions must be a non-negative integer.");
  }
  return Object.freeze({
    ...input,
    window: Object.freeze({ ...input.window }),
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
