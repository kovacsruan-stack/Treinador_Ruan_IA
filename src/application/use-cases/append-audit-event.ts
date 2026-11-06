import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { createAuditEvent } from "../../domain/audit-event.js";
import type { AuditEvent } from "../../domain/audit-event.js";
import type { AuditEventRepository, TenantTransactionPort } from "../ports/persistence-ports.js";

export interface AppendAuditEventInput {
  readonly tenantId: string;
  readonly event: AuditEvent;
}

/**
 * Persists audit records through an append-only repository.
 * Tenant consistency is checked here and must also be enforced by the adapter.
 */
export class AppendAuditEvent {
  constructor(
    private readonly repository: AuditEventRepository,
    private readonly transaction: TenantTransactionPort,
  ) {}

  async execute(input: AppendAuditEventInput): Promise<void> {
    assertNonEmptyString(input.tenantId, "tenantId");
    const validatedEvent = createAuditEvent(input.event);
    if (validatedEvent.tenantId !== input.tenantId) {
      throw new DomainError("VALIDATION_ERROR", "Audit event tenant does not match the active tenant.");
    }

    await this.transaction.execute(input.tenantId, async () => {
      await this.repository.append(validatedEvent);
    });
  }
}
