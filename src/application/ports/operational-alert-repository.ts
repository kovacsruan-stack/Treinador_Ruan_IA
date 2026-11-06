import type { OperationalAlert } from "../../domain/operational-intelligence.js";

export interface OperationalAlertRepository {
  listActive(workspaceId: string): Promise<readonly OperationalAlert[]>;
}
