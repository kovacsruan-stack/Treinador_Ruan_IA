import type { FinanceEntry, FinancePeriodSummary } from "../../domain/finance.js";

export interface FinanceDateRange {
  readonly from: string;
  readonly to: string;
}

/**
 * Persistence adapters must enforce uniqueness for (workspaceId, source, externalReference)
 * atomically. A pre-read alone is not sufficient to prevent concurrent duplicate imports.
 */
export interface FinanceRepository {
  create(entry: FinanceEntry): Promise<void>;
  findByExternalReference(
    workspaceId: string,
    source: "manual" | "mfit_reconciliation",
    externalReference: string,
  ): Promise<FinanceEntry | null>;
  listByPeriod(workspaceId: string, range: FinanceDateRange): Promise<readonly FinanceEntry[]>;
}

export interface FinanceSummary {
  readonly period: FinanceDateRange;
  readonly totals: FinancePeriodSummary;
}
