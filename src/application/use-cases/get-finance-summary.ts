import { createFinanceEntry } from "../../domain/finance.js";
import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";
import type { FinanceSummary, FinanceRepository } from "../ports/finance-repository.js";

function hasValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const calendarDate = new Date(0);
  calendarDate.setUTCFullYear(year!, month! - 1, day!);
  calendarDate.setUTCHours(0, 0, 0, 0);
  return calendarDate.getUTCFullYear() === year &&
    calendarDate.getUTCMonth() === month! - 1 &&
    calendarDate.getUTCDate() === day;
}

function parseBoundary(value: string, isEnd: boolean): number {
  if (hasValidCalendarDate(value)) {
    return Date.parse(`${value}T${isEnd ? "23:59:59.999" : "00:00:00.000"}Z`);
  }
  if (!isValidUtcTimestamp(value)) return Number.NaN;
  return Date.parse(value);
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
    const totals = (await import("../../domain/finance.js")).summarizeFinancePeriod(entries, workspaceId);
    return Object.freeze({ period: normalizedPeriod, totals });
  }
}
