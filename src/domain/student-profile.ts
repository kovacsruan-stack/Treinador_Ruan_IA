import { DomainError, assertNonEmptyString } from "./errors.js";

export type ProfileFieldStatus = "present" | "missing" | "not_assessed" | "not_applicable";

export interface ProfileField {
  readonly key: string;
  readonly label: string;
  readonly status: ProfileFieldStatus;
  readonly requiredFor: readonly string[];
}

export interface ProfileCompleteness {
  readonly total: number;
  readonly present: number;
  readonly missing: number;
  readonly notAssessed: number;
  readonly notApplicable: number;
  readonly percentage: number | null;
  readonly fields: readonly ProfileField[];
}

/**
 * Completeness is descriptive only. It never infers a health condition or fills gaps.
 * not_applicable is excluded from the denominator; not_assessed remains incomplete.
 */
export function assessProfileCompleteness(fields: readonly ProfileField[]): ProfileCompleteness {
  const keys = new Set<string>();
  for (const field of fields) {
    assertNonEmptyString(field.key, "field.key");
    assertNonEmptyString(field.label, "field.label");
    const normalized = field.key.trim().toLocaleLowerCase("pt-BR");
    if (keys.has(normalized)) throw new DomainError("VALIDATION_ERROR", `Duplicate profile field: ${field.key}`);
    keys.add(normalized);
  }

  const applicable = fields.filter((field) => field.status !== "not_applicable");
  const present = fields.filter((field) => field.status === "present").length;
  const missing = fields.filter((field) => field.status === "missing").length;
  const notAssessed = fields.filter((field) => field.status === "not_assessed").length;
  const notApplicable = fields.length - applicable.length;

  return Object.freeze({
    total: applicable.length,
    present,
    missing,
    notAssessed,
    notApplicable,
    percentage: applicable.length === 0 ? null : Math.round((present / applicable.length) * 100),
    fields: Object.freeze(fields.map((field) => Object.freeze({ ...field, requiredFor: Object.freeze([...field.requiredFor]) }))),
  });
}
