import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { ProviderCapabilityPort } from "./provider-capability-port.js";

/** Fails closed: only explicitly verified operations may be invoked by an adapter. */
export function assertProviderOperationSupported(registry: ProviderCapabilityPort, operation: string): void {
  assertNonEmptyString(operation, "operation");
  const capability = registry.get(operation);
  if (!capability) {
    throw new DomainError("UNSUPPORTED_OPERATION", `Provider operation is not registered: ${operation}.`);
  }
  if (capability.status !== "supported") {
    throw new DomainError(
      "UNSUPPORTED_OPERATION",
      `Provider operation ${operation} is ${capability.status}: ${capability.reason}`,
    );
  }
}
