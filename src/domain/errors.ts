export type DomainErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"\n  | "CONFLICT"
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
