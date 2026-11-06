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

export function createFact<T>(
  value: T,
  source: DataSource,
  confidence: Confidence,
  observedAt: string,
  completeness: Completeness,
): Fact<T> {
  const timestamp = Date.parse(observedAt);
  if (!Number.isFinite(timestamp)) {
    throw new TypeError("observedAt must be a valid ISO-8601 timestamp.");
  }
  return Object.freeze({ value, source, confidence, observedAt, completeness });
}
