import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import type { KnowledgeReference, KnowledgeReviewStatus } from "../../domain/knowledge-reference.js";
import type { KnowledgeReferenceRepository } from "../ports/knowledge-reference-port.js";

export interface SearchKnowledgeReferencesInput {
  readonly workspaceId: string;
  readonly query: string;
  readonly topics?: readonly string[];
  readonly targetPopulation?: readonly string[];
  readonly evidenceTiers?: readonly KnowledgeReference["evidenceTier"][];
  readonly includeUnapproved?: boolean;
  readonly limit?: number;
}

export interface SearchKnowledgeReferencesResult {
  readonly references: readonly KnowledgeReference[];
  readonly appliedFilters: {
    readonly reviewStatuses: readonly KnowledgeReviewStatus[];
    readonly limit: number;
  };
}

const MAX_LIMIT = 20;
const DEFAULT_LIMIT = 8;

function normalizeTerms(value: string): readonly string[] {
  return value.toLocaleLowerCase("pt-BR").split(/[^\p{L}\p{N}]+/u).filter((term) => term.length > 1);
}

function scoreReference(reference: KnowledgeReference, terms: readonly string[]): number {
  const title = normalizeTerms(reference.title);
  const topics = reference.topics.flatMap(normalizeTerms);
  const authors = reference.authors.flatMap(normalizeTerms);
  return terms.reduce((score, term) =>
    score + (title.includes(term) ? 5 : 0) + (topics.includes(term) ? 3 : 0) +
    (authors.includes(term) ? 1 : 0), 0);
}

export class SearchKnowledgeReferences {
  public constructor(private readonly repository: KnowledgeReferenceRepository) {}

  public async execute(input: SearchKnowledgeReferencesInput): Promise<SearchKnowledgeReferencesResult> {
    assertNonEmptyString(input.workspaceId, "workspaceId");
    assertNonEmptyString(input.query, "query");

    const limit = input.limit ?? DEFAULT_LIMIT;
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      throw new DomainError("VALIDATION_ERROR", `limit must be an integer between 1 and ${MAX_LIMIT}.`);
    }

    const terms = normalizeTerms(input.query);
    if (terms.length === 0) {
      throw new DomainError("VALIDATION_ERROR", "query must contain at least one searchable term.");
    }

    const reviewStatuses: readonly KnowledgeReviewStatus[] = input.includeUnapproved === true
      ? ["approved", "candidate", "in_review"]
      : ["approved"];

    const references = await this.repository.search({
      workspaceId: input.workspaceId,
      ...(input.topics === undefined ? {} : { topics: input.topics }),
      ...(input.targetPopulation === undefined ? {} : { targetPopulation: input.targetPopulation }),
      ...(input.evidenceTiers === undefined ? {} : { evidenceTiers: input.evidenceTiers }),
      reviewStatuses,
      limit: MAX_LIMIT,
    });

    const ranked = references
      .filter((reference) => reviewStatuses.includes(reference.reviewStatus))
      .map((reference) => ({ reference, score: scoreReference(reference, terms) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || a.reference.title.localeCompare(b.reference.title));

    return Object.freeze({
      references: Object.freeze(ranked.slice(0, limit).map((item) => item.reference)),
      appliedFilters: Object.freeze({ reviewStatuses, limit }),
    });
  }
}
