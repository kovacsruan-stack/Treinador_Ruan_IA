import { DomainError, assertNonEmptyString } from "./errors.js";

export type KnowledgeSourceType =
  | "book"
  | "guideline"
  | "systematic_review"
  | "primary_study"
  | "internal_framework"
  | "educational_resource";

export type KnowledgeReviewStatus = "candidate" | "in_review" | "approved" | "retired";
export type KnowledgeEvidenceTier = "guideline" | "systematic_review" | "primary_study" | "textbook" | "practice_material";

export interface KnowledgeReferenceInput {
  readonly id: string;
  readonly title: string;
  readonly authors: readonly string[];
  readonly sourceType: KnowledgeSourceType;
  readonly evidenceTier: KnowledgeEvidenceTier;
  readonly publishedYear?: number;
  readonly edition?: string;
  readonly doi?: string;
  readonly isbn?: string;
  readonly url: string;
  readonly topics: readonly string[];
  readonly targetPopulation: readonly string[];
  readonly limitations: readonly string[];
  readonly reviewStatus: KnowledgeReviewStatus;
  readonly reviewerId?: string;
  readonly reviewedAt?: string;
  readonly version: string;
}

export interface KnowledgeReference extends KnowledgeReferenceInput {
  readonly createdAt: string;
}

const SOURCE_TYPES: readonly KnowledgeSourceType[] = [
  "book", "guideline", "systematic_review", "primary_study", "internal_framework", "educational_resource",
];
const EVIDENCE_TIERS: readonly KnowledgeEvidenceTier[] = [
  "guideline", "systematic_review", "primary_study", "textbook", "practice_material",
];
const REVIEW_STATUSES: readonly KnowledgeReviewStatus[] = ["candidate", "in_review", "approved", "retired"];

function assertStringArray(values: readonly string[], field: string): void {
  if (!Array.isArray(values) || values.some((value) => typeof value !== "string" || !value.trim())) {
    throw new DomainError("VALIDATION_ERROR", `${field} must contain non-empty strings only.`);
  }
}

function assertDate(value: string, field: string): void {
  if (!Number.isFinite(Date.parse(value))) {
    throw new DomainError("VALIDATION_ERROR", `${field} must be a valid date or ISO-8601 timestamp.`);
  }
}

export function createKnowledgeReference(
  input: KnowledgeReferenceInput,
  createdAt: string,
): KnowledgeReference {
  assertNonEmptyString(input.id, "id");
  assertNonEmptyString(input.title, "title");
  assertNonEmptyString(input.version, "version");
  assertNonEmptyString(input.url, "url");
  assertStringArray(input.authors, "authors");
  assertStringArray(input.topics, "topics");
  assertStringArray(input.targetPopulation, "targetPopulation");
  assertStringArray(input.limitations, "limitations");

  if (!SOURCE_TYPES.includes(input.sourceType) || !EVIDENCE_TIERS.includes(input.evidenceTier) ||
      !REVIEW_STATUSES.includes(input.reviewStatus)) {
    throw new DomainError("VALIDATION_ERROR", "Knowledge reference contains an unsupported classification.");
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(input.url);
  } catch {
    throw new DomainError("VALIDATION_ERROR", "url must be an absolute HTTPS URL.");
  }
  if (parsedUrl.protocol !== "https:") {
    throw new DomainError("VALIDATION_ERROR", "url must use HTTPS.");
  }

  if (input.publishedYear !== undefined &&
      (!Number.isInteger(input.publishedYear) || input.publishedYear < 1800 || input.publishedYear > 2200)) {
    throw new DomainError("VALIDATION_ERROR", "publishedYear must be a valid four-digit year.");
  }

  if (input.reviewStatus === "approved") {
    assertNonEmptyString(input.reviewerId, "reviewerId");
    assertNonEmptyString(input.reviewedAt, "reviewedAt");
    assertDate(input.reviewedAt, "reviewedAt");
  } else if (input.reviewedAt !== undefined) {
    assertDate(input.reviewedAt, "reviewedAt");
  }

  assertDate(createdAt, "createdAt");

  return Object.freeze({
    ...input,
    authors: Object.freeze([...input.authors]),
    topics: Object.freeze([...input.topics]),
    targetPopulation: Object.freeze([...input.targetPopulation]),
    limitations: Object.freeze([...input.limitations]),
    createdAt,
  });
}
