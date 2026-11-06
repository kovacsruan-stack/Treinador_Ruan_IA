import type { KnowledgeReference, KnowledgeReviewStatus } from "../../domain/knowledge-reference.js";

export interface KnowledgeReferenceQuery {
  readonly workspaceId: string;
  readonly topics?: readonly string[];
  readonly targetPopulation?: readonly string[];
  readonly evidenceTiers?: readonly KnowledgeReference["evidenceTier"][];
  readonly reviewStatuses: readonly KnowledgeReviewStatus[];
  readonly limit: number;
}

export interface KnowledgeReferenceRepository {
  search(query: KnowledgeReferenceQuery): Promise<readonly KnowledgeReference[]>;
}
