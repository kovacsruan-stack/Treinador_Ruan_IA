import { DomainError, assertNonEmptyString } from "./errors.js";
import type { Fact } from "./provenance.js";

export type EvaluationKind = "online" | "in_person" | "other";
export type MeasurementUnit = "kg" | "cm" | "percent" | "count" | "seconds";

export interface EvaluationMeasurement {
  readonly metric: string;
  readonly value: Fact<number>;
  readonly unit: MeasurementUnit;
}

export interface StudentEvaluation {
  readonly evaluationId: string;
  readonly studentKey: string;
  readonly kind: EvaluationKind;
  readonly measuredAt: string;
  readonly measurements: readonly EvaluationMeasurement[];
}

export interface MeasurementDelta {
  readonly metric: string;
  readonly previous: number;
  readonly current: number;
  readonly delta: number;
  readonly unit: MeasurementUnit;
}

export interface EvaluationComparison {
  readonly studentKey: string;
  readonly previousEvaluationId: string;
  readonly currentEvaluationId: string;
  readonly measurements: readonly MeasurementDelta[];
  readonly excludedMetrics: readonly string[];
}

function validateEvaluation(evaluation: StudentEvaluation): number {
  assertNonEmptyString(evaluation.evaluationId, "evaluationId");
  assertNonEmptyString(evaluation.studentKey, "studentKey");
  const measuredAt = Date.parse(evaluation.measuredAt);
  if (!Number.isFinite(measuredAt)) {
    throw new DomainError("VALIDATION_ERROR", "Evaluation measuredAt must be a valid timestamp.");
  }
  if (!["online", "in_person", "other"].includes(evaluation.kind)) {
    throw new DomainError("VALIDATION_ERROR", "Evaluation kind is invalid.");
  }
  const seen = new Set<string>();
  for (const measurement of evaluation.measurements) {
    assertNonEmptyString(measurement.metric, "measurement.metric");
    if (!Number.isFinite(measurement.value.value)) {
      throw new DomainError("VALIDATION_ERROR", "Measurement values must be finite numbers.");
    }
    if (!["kg", "cm", "percent", "count", "seconds"].includes(measurement.unit)) {
      throw new DomainError("VALIDATION_ERROR", "Measurement unit is invalid.");
    }
    const key = measurement.metric.trim().toLocaleLowerCase("pt-BR");
    if (seen.has(key)) throw new DomainError("VALIDATION_ERROR", `Duplicate metric: ${measurement.metric}.`);
    seen.add(key);
  }
  return measuredAt;
}

/** Compares only same-student, same-kind evaluations. Incompatible metrics are excluded, never guessed. */
export function compareEvaluations(previous: StudentEvaluation, current: StudentEvaluation): EvaluationComparison {
  const previousDate = validateEvaluation(previous);
  const currentDate = validateEvaluation(current);
  if (previous.studentKey !== current.studentKey || previous.kind !== current.kind) {
    throw new DomainError("VALIDATION_ERROR", "Evaluations must belong to the same student and kind.");
  }
  if (previous.evaluationId === current.evaluationId || previousDate >= currentDate) {
    throw new DomainError("VALIDATION_ERROR", "Current evaluation must be distinct and later than previous evaluation.");
  }

  const previousByMetric = new Map(previous.measurements.map((item) => [item.metric.trim().toLocaleLowerCase("pt-BR"), item]));
  const deltas: MeasurementDelta[] = [];
  const excluded: string[] = [];

  for (const item of current.measurements) {
    const metricKey = item.metric.trim().toLocaleLowerCase("pt-BR");
    const before = previousByMetric.get(metricKey);
    if (!before) {
      excluded.push(item.metric);
      continue;
    }
    previousByMetric.delete(metricKey);
    if (before.unit !== item.unit) {
      excluded.push(item.metric);
      continue;
    }
    deltas.push(Object.freeze({
      metric: item.metric,
      previous: before.value.value,
      current: item.value.value,
      delta: item.value.value - before.value.value,
      unit: item.unit,
    }));
  }
  for (const item of previousByMetric.values()) excluded.push(item.metric);

  return Object.freeze({
    studentKey: current.studentKey,
    previousEvaluationId: previous.evaluationId,
    currentEvaluationId: current.evaluationId,
    measurements: Object.freeze(deltas),
    excludedMetrics: Object.freeze(excluded),
  });
}
