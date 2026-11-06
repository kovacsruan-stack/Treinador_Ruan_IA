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
  | "finance.read"
  | "operations.read"
  | "communication.propose"
  | "settings.manage";

export interface AccessActor {
  readonly workspaceId: string;
  readonly actorId: string;
}

export interface SingleOwnerAccessPolicyOptions {
  readonly ownerActorId: string;
  readonly workspaceId: string;
}

/** First-release authorization policy: one authenticated owner and one configured workspace. */
export class SingleOwnerAccessPolicy {
  private readonly ownerActorId: string;
  private readonly workspaceId: string;

  constructor(options: SingleOwnerAccessPolicyOptions) {
    assertNonEmptyString(options.ownerActorId, "ownerActorId");
    assertNonEmptyString(options.workspaceId, "workspaceId");
    this.ownerActorId = options.ownerActorId;
    this.workspaceId = options.workspaceId;
  }

  assert(actor: AccessActor, permission: Permission): void {
    assertNonEmptyString(actor.workspaceId, "actor.workspaceId");
    assertNonEmptyString(actor.actorId, "actor.actorId");

    if (actor.actorId !== this.ownerActorId || actor.workspaceId !== this.workspaceId) {
      throw new DomainError("UNSUPPORTED_OPERATION", "This installation is restricted to its configured owner and workspace.");
    }
    if (!this.isPermission(permission)) {
      throw new DomainError("UNSUPPORTED_OPERATION", "Unknown permission; access is denied by default.");
    }
  }

  private isPermission(value: string): value is Permission {
    return [
      "student.read", "training.read", "training.propose", "training.approve",
      "evaluation.read", "evaluation.write", "notification.propose",
      "notification.approve", "audit.read", "finance.read", "operations.read",
      "communication.propose", "settings.manage",
    ].includes(value);
  }
}
