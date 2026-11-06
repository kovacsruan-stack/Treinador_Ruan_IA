import { DomainError, assertNonEmptyString } from "../../domain/errors.js";

export type Permission =
  | "student.read"
  | "training.read"
  | "training.propose"
  | "training.approve"
  | "evaluation.read"
  | "evaluation.write"
  | "notification.propose"
  | "notification.approve"
  | "audit.read"
  | "settings.manage";

export interface AccessActor {
  readonly workspaceId: string;
  readonly actorId: string;
}

export interface SingleOwnerAccessPolicyOptions {
  /** Stable internal identifier for the only human operator of this installation. */
  readonly ownerActorId: string;
}

/**
 * First-release authorization policy: one authenticated owner, no delegated roles.
 * Authentication/session validation belongs to the API boundary; this policy only
 * verifies the authenticated principal and grants the application's permission set.
 */
export class SingleOwnerAccessPolicy {
  private readonly ownerActorId: string;

  constructor(options: SingleOwnerAccessPolicyOptions) {
    assertNonEmptyString(options.ownerActorId, "ownerActorId");
    this.ownerActorId = options.ownerActorId;
  }

  assert(actor: AccessActor, permission: Permission): void {
    assertNonEmptyString(actor.workspaceId, "actor.workspaceId");
    assertNonEmptyString(actor.actorId, "actor.actorId");

    if (actor.actorId !== this.ownerActorId) {
      throw new DomainError("UNSUPPORTED_OPERATION", "This installation is restricted to its configured owner.");
    }

    if (!this.isPermission(permission)) {
      throw new DomainError("UNSUPPORTED_OPERATION", "Unknown permission; access is denied by default.");
    }
  }

  private isPermission(value: string): value is Permission {
    return [
      "student.read",
      "training.read",
      "training.propose",
      "training.approve",
      "evaluation.read",
      "evaluation.write",
      "notification.propose",
      "notification.approve",
      "audit.read",
      "settings.manage",
    ].includes(value);
  }
}
