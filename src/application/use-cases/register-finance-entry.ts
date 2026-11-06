import { createFinanceEntry } from "../../domain/finance.js";
import { DomainError } from "../../domain/errors.js";
import type { FinanceEntry } from "../../domain/finance.js";
import type { FinanceRepository } from "../ports/finance-repository.js";

function hasSameEntry(left: FinanceEntry, right: FinanceEntry): boolean {
  return left.id === right.id &&
    left.workspaceId === right.workspaceId &&
    left.kind === right.kind &&
    left.amountCents === right.amountCents &&
    left.currency === right.currency &&
    left.category === right.category &&
    left.description === right.description &&
    left.occurredAt === right.occurredAt &&
    left.source === right.source &&
    left.externalReference === right.externalReference &&
    left.status === right.status &&
    left.createdAt === right.createdAt;
}

export class RegisterFinanceEntry {
  public constructor(private readonly financeRepository: FinanceRepository) {}

  public async execute(input: FinanceEntry): Promise<FinanceEntry> {
    const entry = createFinanceEntry(input);

    if (entry.externalReference) {
      const existing = await this.financeRepository.findByExternalReference(
        entry.workspaceId, entry.source, entry.externalReference,
      );
      if (existing) {
        const validatedExisting = createFinanceEntry(existing);
        if (validatedExisting.workspaceId !== entry.workspaceId ||
            validatedExisting.source !== entry.source ||
            validatedExisting.externalReference !== entry.externalReference) {
          throw new DomainError("CONFLICT", "Finance repository returned a record outside the external-reference scope.");
        }
        if (hasSameEntry(validatedExisting, entry)) return validatedExisting;
        throw new DomainError("CONFLICT", "An entry with this external reference already exists with different data.");
      }
    }

    // The adapter must enforce (workspaceId, source, externalReference) atomically.
    await this.financeRepository.create(entry);
    return entry;
  }
}
