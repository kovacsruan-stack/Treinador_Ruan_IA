import { createFinanceEntry, summarizeFinancePeriod } from "../../domain/finance.js";
import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { FinanceSummary, FinanceRepository } from "../ports/finance-repository.js";

function hasValidCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day;
}

function parseBoundary(value: string, isEnd: boolean): number {
  if (typeof value !== "string" || !hasValidCalendarDate(value)) return Number.NaN;
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!isDateOnly && !/^\d{4}-\d{2}-\d{2}T/.test(value)) return Number.NaN;
  const normalized = isDateOnly
    ? `${value}T${isEnd ? "23:59:59.999" : "00:00:00.000"}Z`
    : value;
  return Date.parse(normalized);
}

export class GetFinanceSummary {
  public constructor(private readonly financeRepository: FinanceRepository) {}

  public async execute(
    workspaceId: string,
    period: { readonly from: string; readonly to: string },
  ): Promise<FinanceSummary> {
    assertNonEmptyString(workspaceId, "workspaceId");
    const from = parseBoundary(period.from, false);
    const to = parseBoundary(period.to, true);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) {
      throw new DomainError("VALIDATION_ERROR", "Finance period must contain valid dates and from must not be after to.");
    }

    const normalizedPeriod = Object.freeze({
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
    });
    const entries = await this.financeRepository.listByPeriod(workspaceId, normalizedPeriod);
    for (const entry of entries) {
      const validated = createFinanceEntry(entry);
      const occurredAt = Date.parse(validated.occurredAt);
      if (occurredAt < from || occurredAt > to) {
        throw new DomainError("VALIDATION_ERROR", "Finance repository returned an entry outside the requested period.");
      }
    }
    const totals = summarizeFinancePeriod(entries, workspaceId);
    return Object.freeze({ period: normalizedPeriod, totals });
  }
}
