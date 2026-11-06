import { DomainError, assertNonEmptyString } from "../../domain/errors.js";

export type RuntimeEnvironment = "development" | "test" | "production";

export interface AppConfig {
  readonly environment: RuntimeEnvironment;
  readonly ownerActorId: string;
  readonly workspaceId: string;
  readonly sessionTtlSeconds: number;
}

export type EnvironmentSource = Readonly<Record<string, string | undefined>>;

/** Parse only non-secret application identity settings; credentials belong in a secret manager. */
export function loadAppConfig(source: EnvironmentSource): AppConfig {
  const environment = source["NODE_ENV"] ?? "development";
  if (environment !== "development" && environment !== "test" && environment !== "production") {
    throw new DomainError("VALIDATION_ERROR", "NODE_ENV must be development, test or production.");
  }

  const ownerActorId = source["OWNER_ACTOR_ID"];
  const workspaceId = source["WORKSPACE_ID"];
  assertNonEmptyString(ownerActorId, "OWNER_ACTOR_ID");
  assertNonEmptyString(workspaceId, "WORKSPACE_ID");

  const rawTtl = source["SESSION_TTL_SECONDS"] ?? "1800";
  if (!/^[1-9]\d*$/.test(rawTtl)) {
    throw new DomainError("VALIDATION_ERROR", "SESSION_TTL_SECONDS must be a positive integer.");
  }
  const sessionTtlSeconds = Number(rawTtl);
  if (!Number.isSafeInteger(sessionTtlSeconds) || sessionTtlSeconds > 86_400) {
    throw new DomainError("VALIDATION_ERROR", "SESSION_TTL_SECONDS must not exceed 86400.");
  }

  return Object.freeze({ environment, ownerActorId, workspaceId, sessionTtlSeconds });
}
