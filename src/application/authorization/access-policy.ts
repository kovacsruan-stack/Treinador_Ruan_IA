import { DomainError, assertNonEmptyString } from "../../domain/errors.js";

export type AccessRole = "owner" | "trainer" | "assistant" | "viewer";
export type Permission = "student.read" | "training.read" | "training.propose" | "training.approve" | "evaluation.read" | "evaluation.write" | "notification.propose" | "notification.approve" | "audit.read" | "settings.manage";
export interface AccessActor { readonly tenantId: string; readonly actorId: string; readonly role: AccessRole; }

const rolePermissions: Readonly<Record<AccessRole, readonly Permission[]>> = {
  owner: ["student.read", "training.read", "training.propose", "training.approve", "evaluation.read", "evaluation.write", "notification.propose", "notification.approve", "audit.read", "settings.manage"],
  trainer: ["student.read", "training.read", "training.propose", "training.approve", "evaluation.read", "evaluation.write", "notification.propose", "notification.approve", "audit.read"],
  assistant: ["student.read", "training.read", "training.propose", "evaluation.read", "notification.propose"],
  viewer: ["student.read", "training.read", "evaluation.read"],
};

/** Deny-by-default permission check. Tenant ownership must still be enforced by the data adapter. */
export function assertPermission(actor: AccessActor, permission: Permission): void {
  assertNonEmptyString(actor.tenantId, "actor.tenantId");
  assertNonEmptyString(actor.actorId, "actor.actorId");
  if (!Object.prototype.hasOwnProperty.call(rolePermissions, actor.role)) {
    throw new DomainError("UNSUPPORTED_OPERATION", "Unknown access role; access is denied by default.");
  }
  if (!rolePermissions[actor.role].includes(permission)) {
    throw new DomainError("APPROVAL_REQUIRED", `Role ${actor.role} does not have permission ${permission}.`);
  }
}
