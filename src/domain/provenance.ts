import { DomainError, isValidUtcTimestamp } from "./errors.js";

export type DataSource = "mfit_mcp" | "trainer_report" | "student_report" | "derived";
export type Confidence = "observed" | "reported" | "inferred" | "recommended";
export type Completeness = "complete" | "partial" | "unknown";

export interface Fact<T> {
  readonly value: T;
  readonly source: DataSource;
  readonly confidence: Confidence;
  readonly observedAt: string;
  readonly completeness: Completeness;
}

const DATA_SOURCES: readonly DataSource[] = ["mfit_mcp", "trainer_report", "student_report", "derived"];
const CONFIDENCE_LEVELS: readonly Confidence[] = ["observed", "reported", "inferred", "recommended"];
const COMPLETENESS_LEVELS: readonly Completeness[] = ["complete", "partial", "unknown"];

export function createFact<T>(
  value: T,
  source: DataSource,
  confidence: Confidence,
  observedAt: string,
  completeness: Completeness,
): Fact<T> {
  if (!DATA_SOURCES.includes(source) || !CONFIDENCE_LEVELS.includes(confidence) ||
      !COMPLETENESS_LEVELS.includes(completeness)) {
    throw new DomainError("VALIDATION_ERROR", "Fact provenance contains an unsupported source, confidence or completeness value.");
  }
  if (!isValidUtcTimestamp(observedAt)) {
    throw new DomainError("VALIDATION_ERROR", "observedAt must be a valid UTC ISO-8601 timestamp.");
  }
  return Object.freeze({ value, source, confidence, observedAt, completeness });
}
