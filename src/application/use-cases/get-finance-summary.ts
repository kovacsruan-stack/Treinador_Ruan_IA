import { createFinanceEntry, summarizeFinancePeriod } from "../../domain/finance.js";
import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { FinanceSummary } from "../ports/finance-repository.js";
import type { FinanceRepository } from "../ports/finance-repository.js";

export class GetFinanceSummary {
  public constructor(private readonly financeRepository: FinanceRepository) {}

  public async execute(
    workspaceId: string,
    period: { readonly from: string; readonly to: string },
  ): Promise<FinanceSummary> {
    assertNonEmptyString(workspaceId, "workspaceId");
    const from = Date.parse(period.from);
    const to = Date.parse(period.to);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) {
      throw new DomainError("VALIDATION_ERROR", "Finance period must contain valid dates and from must not be after to.");
    }

    const normalizedPeriod = Object.freeze({
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
    });
    const entries = await this.financeRepository.listByPeriod(workspaceId, normalizedPeriod);
    for (const entry of entries) {\n      const validated = createFinanceEntry(entry);\n      const occurredAt = Date.parse(validated.occurredAt);\n      if (occurredAt < from || occurredAt > to) {\n        throw new DomainError("VALIDATION_ERROR", "Finance repository returned an entry outside the requested period.");\n      }\n    }\n    const totals = summarizeFinancePeriod(entries, workspaceId);
    return Object.freeze({ period: normalizedPeriod, totals });
  }
}
