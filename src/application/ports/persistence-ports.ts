import type { AuditEvent } from "../../domain/audit-event.js";
import type { HumanApproval, WritePreview } from "../approval/approval-contracts.js";

export interface TenantScopedRecord {
  readonly tenantId: string;
  readonly id: string;
}

export interface AuditEventRepository {
  append(event: AuditEvent): Promise<void>;
  findByCorrelationId(tenantId: string, correlationId: string): Promise<readonly AuditEvent[]>;
}

export interface ApprovalRecord extends TenantScopedRecord {
  readonly preview: WritePreview;
  readonly approval: HumanApproval | null;
  readonly status: "awaiting_approval" | "approved" | "confirming" | "succeeded" | "failed" | "outcome_unknown" | "cancelled";
  readonly idempotencyKey: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ApprovalRepository {
  create(record: ApprovalRecord): Promise<void>;
  getById(tenantId: string, id: string): Promise<ApprovalRecord | null>;
  updateStatus(tenantId: string, id: string, expectedStatus: ApprovalRecord["status"], nextStatus: ApprovalRecord["status"], updatedAt: string): Promise<boolean>;
}

/** Implementations must enforce tenantId in every query and mutation, not only at the API layer. */
export interface TenantTransactionPort {
  execute<T>(tenantId: string, work: () => Promise<T>): Promise<T>;
}
