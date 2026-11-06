import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "./errors.js";

export type FinanceEntryKind = "income" | "expense";
export type FinanceEntrySource = "manual" | "mfit_reconciliation";
export type FinanceEntryStatus = "posted" | "reversed";

export interface FinanceEntry {
  readonly id: string;
  readonly workspaceId: string;
  readonly kind: FinanceEntryKind;
  readonly amountCents: number;
  readonly currency: "BRL";
  readonly category: string;
  readonly description: string;
  readonly occurredAt: string;
  readonly source: FinanceEntrySource;
  readonly externalReference?: string;
  readonly status: FinanceEntryStatus;
  readonly createdAt: string;
}

export interface FinancePeriodSummary {
  readonly currency: "BRL";
  readonly incomeCents: number;
  readonly expenseCents: number;
  readonly netCents: number;
  readonly entryCount: number;
}

/** Monetary values are integer cents; floating-point currency is never accepted. */
export function createFinanceEntry(input: FinanceEntry): FinanceEntry {
  for (const [field, value] of Object.entries({
    id: input.id,
    workspaceId: input.workspaceId,
    category: input.category,
    description: input.description,
  })) assertNonEmptyString(value, field);

  if (!Number.isSafeInteger(input.amountCents) || input.amountCents <= 0) {
    throw new DomainError("VALIDATION_ERROR", "amountCents must be a positive safe integer.");
  }
  if (input.currency !== "BRL") throw new DomainError("VALIDATION_ERROR", "Only BRL is supported in this release.");
  if (input.kind !== "income" && input.kind !== "expense") throw new DomainError("VALIDATION_ERROR", "Invalid finance entry kind.");
  if (input.source !== "manual" && input.source !== "mfit_reconciliation") throw new DomainError("VALIDATION_ERROR", "Invalid finance entry source.");
  if (input.status !== "posted" && input.status !== "reversed") throw new DomainError("VALIDATION_ERROR", "Invalid finance entry status.");
  if (!isValidUtcTimestamp(input.occurredAt) || !isValidUtcTimestamp(input.createdAt)) {
    throw new DomainError("VALIDATION_ERROR", "Finance timestamps must be valid UTC ISO-8601 timestamps.");
  }
  if (input.externalReference !== undefined) assertNonEmptyString(input.externalReference, "externalReference");
  if (input.source === "mfit_reconciliation" && input.externalReference === undefined) {
    throw new DomainError("VALIDATION_ERROR", "MFIT reconciliation entries require an external reference.");
  }
  return Object.freeze({ ...input });
}

export function summarizeFinancePeriod(entries: readonly FinanceEntry[], workspaceId: string): FinancePeriodSummary {
  assertNonEmptyString(workspaceId, "workspaceId");
  let incomeCents = 0;
  let expenseCents = 0;
  let entryCount = 0;
  const seen = new Set<string>();

  for (const candidate of entries) {
    const entry = createFinanceEntry(candidate);
    if (entry.workspaceId !== workspaceId) throw new DomainError("VALIDATION_ERROR", "Finance entries from different workspaces cannot be aggregated.");
    if (seen.has(entry.id)) throw new DomainError("VALIDATION_ERROR", "Duplicate finance entry id detected.");
    seen.add(entry.id);
    if (entry.status === "reversed") continue;
    entryCount += 1;
    if (entry.kind === "income") incomeCents += entry.amountCents;
    else expenseCents += entry.amountCents;
  }

  const netCents = incomeCents - expenseCents;
  if (!Number.isSafeInteger(incomeCents) || !Number.isSafeInteger(expenseCents) || !Number.isSafeInteger(netCents)) {
    throw new DomainError("VALIDATION_ERROR", "Finance aggregate exceeds safe integer precision.");
  }
  return Object.freeze({ currency: "BRL", incomeCents, expenseCents, netCents, entryCount });
}
