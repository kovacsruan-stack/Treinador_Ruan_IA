import { createFinanceEntry } from "../../domain/finance.js";
import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { FinanceEntry } from "../../domain/finance.js";
import type { FinanceRepository } from "../ports/finance-repository.js";

export class RegisterFinanceEntry {
  public constructor(private readonly financeRepository: FinanceRepository) {}

  public async execute(input: FinanceEntry): Promise<FinanceEntry> {
    const entry = createFinanceEntry(input);

    if (entry.externalReference) {
      const existing = await this.financeRepository.findByExternalReference(
        entry.workspaceId,
        entry.source,
        entry.externalReference,
      );
      if (existing) {
        if (existing.id === entry.id) return existing;
        throw new DomainError("VALIDATION_ERROR", "An entry with this external reference already exists.");
      }
    }

    await this.financeRepository.create(entry);
    return entry;
  }
}
