export type CapabilityStatus = "supported" | "unsupported" | "unverified";

export interface ProviderCapability {
  readonly operation: string;
  readonly status: CapabilityStatus;
  readonly reason: string;
  readonly requiresPreview: boolean;
  readonly requiresHumanApproval: boolean;
}

export interface ProviderCapabilityPort {
  get(operation: string): ProviderCapability | null;
  list(): readonly ProviderCapability[];
}

export class StaticProviderCapabilityRegistry implements ProviderCapabilityPort {
  private readonly capabilities: ReadonlyMap<string, ProviderCapability>;

  public constructor(capabilities: readonly ProviderCapability[]) {
    const entries = new Map<string, ProviderCapability>();
    for (const capability of capabilities) {
      if (!capability.operation.trim() || entries.has(capability.operation)) {
        throw new TypeError("Provider capabilities require unique, non-empty operation names.");
      }
      entries.set(capability.operation, Object.freeze({ ...capability }));
    }
    this.capabilities = entries;
  }

  public get(operation: string): ProviderCapability | null {
    return this.capabilities.get(operation) ?? null;
  }

  public list(): readonly ProviderCapability[] {
    return Object.freeze([...this.capabilities.values()]);
  }
}
