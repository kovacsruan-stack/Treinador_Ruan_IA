export type DomainErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "AMBIGUOUS_SELECTION"
  | "STALE_PREVIEW"
  | "APPROVAL_REQUIRED"
  | "APPROVAL_MISMATCH"
  | "CONFIRMATION_NOT_APPLIED"
  | "UNSUPPORTED_OPERATION"
  | "OUTCOME_UNKNOWN";

export class DomainError extends Error {
  public constructor(
    public readonly code: DomainErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "DomainError";
  }
}

export function assertNonEmptyString(
  value: unknown,
  fieldName: string,
): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new DomainError("VALIDATION_ERROR", `${fieldName} must be a non-empty string.`);
  }
}

/**
 * Accepts unambiguous UTC ISO-8601 timestamps only.
 * Restricting persisted timestamps to Z avoids host-local timezone ambiguity.
 */
export function isValidUtcTimestamp(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) {
    return false;
  }

  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return false;

  const datePart = value.slice(0, 10);
  const [year, month, day] = datePart.split("-").map(Number);
  const calendarDate = new Date(Date.UTC(year!, month! - 1, day!));

  return calendarDate.getUTCFullYear() === year &&
    calendarDate.getUTCMonth() === month! - 1 &&
    calendarDate.getUTCDate() === day;
}
