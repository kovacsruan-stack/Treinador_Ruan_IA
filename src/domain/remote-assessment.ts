import { DomainError, assertNonEmptyString } from "./errors.js";
import type { Fact } from "./provenance.js";

export type AssessmentMode = "in_person" | "remote" | "self_report";
export type AssessmentMetricUnit = "kg" | "cm" | "percent" | "count" | "seconds" | "repetitions" | "score";

export interface AssessmentMetric {
  readonly key: string;
  readonly label: string;
  readonly value: Fact<number>;
  readonly unit: AssessmentMetricUnit;
  readonly protocolId: string;
}

export interface RemoteAssessment {
  readonly assessmentId: string;
  readonly studentKey: string;
  readonly mode: AssessmentMode;
  readonly assessedAt: string;
  readonly assessorId: string;
  readonly consentConfirmed: boolean;
  readonly limitations: readonly string[];
  readonly metrics: readonly AssessmentMetric[];
}

export interface AssessmentMetricDelta {
  readonly key: string;
  readonly label: string;
  readonly previous: number;
  readonly current: number;
  readonly delta: number;
  readonly unit: AssessmentMetricUnit;
  readonly protocolId: string;
}

export interface AssessmentComparison {
  readonly studentKey: string;
  readonly previousAssessmentId: string;
  readonly currentAssessmentId: string;
  readonly comparable: readonly AssessmentMetricDelta[];
  readonly excluded: readonly { readonly key: string; readonly reason: string }[];
  readonly interpretation: "descriptive_only";
}

function validateAssessment(value: RemoteAssessment): number {
  assertNonEmptyString(value.assessmentId, "assessmentId");
  assertNonEmptyString(value.studentKey, "studentKey");
  assertNonEmptyString(value.assessorId, "assessorId");
  const timestamp = Date.parse(value.assessedAt);
  if (!Number.isFinite(timestamp)) throw new DomainError("VALIDATION_ERROR", "assessedAt must be a valid timestamp.");
  if (!["in_person", "remote", "self_report"].includes(value.mode)) {
    throw new DomainError("VALIDATION_ERROR", "Assessment mode is invalid.");
  }
  if (!value.consentConfirmed) throw new DomainError("VALIDATION_ERROR", "Assessment consent must be confirmed.");
  if (!Array.isArray(value.limitations) || value.limitations.some((item) => !item.trim())) {
    throw new DomainError("VALIDATION_ERROR", "Assessment limitations must contain non-empty strings only.");
  }
  const keys = new Set<string>();
  for (const metric of value.metrics) {
    assertNonEmptyString(metric.key, "metric.key");
    assertNonEmptyString(metric.label, "metric.label");
    assertNonEmptyString(metric.protocolId, "metric.protocolId");
    if (!Number.isFinite(metric.value.value)) throw new DomainError("VALIDATION_ERROR", "Assessment values must be finite.");
    if (!["kg", "cm", "percent", "count", "seconds", "repetitions", "score"].includes(metric.unit)) {
      throw new DomainError("VALIDATION_ERROR", "Assessment metric unit is invalid.");
    }
    if (!Number.isFinite(Date.parse(metric.value.observedAt))) {
      throw new DomainError("VALIDATION_ERROR", "Metric observedAt must be a valid timestamp.");
    }
    const key = metric.key.trim().toLocaleLowerCase("pt-BR");
    if (keys.has(key)) throw new DomainError("VALIDATION_ERROR", `Duplicate assessment metric: ${metric.key}.`);
    keys.add(key);
  }
  return timestamp;
}

/** Remote assessments record method limitations and consent; they do not diagnose or clear a person for exercise. */
export function validateRemoteAssessment(value: RemoteAssessment): RemoteAssessment {
  validateAssessment(value);
  return Object.freeze({
    ...value,
    limitations: Object.freeze([...value.limitations]),
    metrics: Object.freeze(value.metrics.map((metric) => Object.freeze({ ...metric, value: Object.freeze({ ...metric.value }) }))),
  });
}

/** Only same-student metrics with identical keys, units and protocol IDs are compared. Results are descriptive, not causal. */
export function compareAssessments(previous: RemoteAssessment, current: RemoteAssessment): AssessmentComparison {
  const previousTime = validateAssessment(previous);
  const currentTime = validateAssessment(current);
  if (previous.studentKey !== current.studentKey) {
    throw new DomainError("VALIDATION_ERROR", "Assessments must belong to the same student.");
  }
  if (previous.assessmentId === current.assessmentId || previousTime >= currentTime) {
    throw new DomainError("VALIDATION_ERROR", "Current assessment must be distinct and later than previous assessment.");
  }
  const prior = new Map(previous.metrics.map((metric) => [metric.key.trim().toLocaleLowerCase("pt-BR"), metric]));
  const comparable: AssessmentMetricDelta[] = [];
  const excluded: { key: string; reason: string }[] = [];
  for (const metric of current.metrics) {
    const key = metric.key.trim().toLocaleLowerCase("pt-BR");
    const before = prior.get(key);
    if (!before) {
      excluded.push({ key: metric.key, reason: "not_present_in_previous_assessment" });
      continue;
    }
    prior.delete(key);
    if (before.unit !== metric.unit) {
      excluded.push({ key: metric.key, reason: "unit_mismatch" });
      continue;
    }
    if (before.protocolId !== metric.protocolId) {
      excluded.push({ key: metric.key, reason: "protocol_mismatch" });
      continue;
    }
    comparable.push(Object.freeze({
      key: metric.key, label: metric.label, previous: before.value.value,
      current: metric.value.value, delta: metric.value.value - before.value.value,
      unit: metric.unit, protocolId: metric.protocolId,
    }));
  }
  for (const metric of prior.values()) excluded.push({ key: metric.key, reason: "not_present_in_current_assessment" });
  return Object.freeze({
    studentKey: current.studentKey,
    previousAssessmentId: previous.assessmentId,
    currentAssessmentId: current.assessmentId,
    comparable: Object.freeze(comparable),
    excluded: Object.freeze(excluded.map((item) => Object.freeze(item))),
    interpretation: "descriptive_only",
  });
}
