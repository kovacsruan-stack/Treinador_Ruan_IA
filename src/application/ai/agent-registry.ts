import { DomainError } from "../../domain/errors.js";
import type { AgentIntent, AgentSpecialist } from "./agent-contracts.js";

export class AgentRegistry {
  private readonly specialists: ReadonlyMap<AgentIntent, AgentSpecialist>;

  public constructor(specialists: readonly AgentSpecialist[]) {
    const entries = new Map<AgentIntent, AgentSpecialist>();
    for (const specialist of specialists) {
      if (entries.has(specialist.intent)) {
        throw new DomainError("CONFLICT", `Duplicate specialist for intent: ${specialist.intent}.`);
      }
      entries.set(specialist.intent, specialist);
    }
    this.specialists = entries;
  }

  public get(intent: AgentIntent): AgentSpecialist {
    const specialist = this.specialists.get(intent);
    if (!specialist) {
      throw new DomainError("UNSUPPORTED_OPERATION", `No specialist is registered for intent: ${intent}.`);
    }
    return specialist;
  }

  public listIntents(): readonly AgentIntent[] {
    return Object.freeze([...this.specialists.keys()].sort());
  }
}
