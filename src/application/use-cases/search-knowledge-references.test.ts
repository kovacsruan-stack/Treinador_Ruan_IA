import test from "node:test";
import assert from "node:assert/strict";
import { createKnowledgeReference } from "../../domain/knowledge-reference.js";
import type { KnowledgeReference } from "../../domain/knowledge-reference.js";
import type { KnowledgeReferenceQuery, KnowledgeReferenceRepository } from "../ports/knowledge-reference-port.js";
import { SearchKnowledgeReferences } from "./search-knowledge-references.js";

const makeReference = (id: string, title: string, status: "approved" | "candidate"): KnowledgeReference =>
  createKnowledgeReference({
    id, title, authors: ["Equipe técnica"], sourceType: "guideline", evidenceTier: "guideline",
    url: "https://example.org/reference", topics: ["musculacao", "forca"],
    targetPopulation: ["adultos saudaveis"], limitations: ["nao extrapolar para criancas"],
    reviewStatus: status,
    ...(status === "approved" ? { reviewerId: "owner", reviewedAt: "2026-11-06T12:00:00.000Z" } : {}),
    version: "1.0.0",
  }, "2026-11-06T12:00:00.000Z");

class InMemoryKnowledgeRepository implements KnowledgeReferenceRepository {
  public lastQuery: KnowledgeReferenceQuery | undefined;
  public constructor(private readonly data: readonly KnowledgeReference[]) {}
  public async search(query: KnowledgeReferenceQuery): Promise<readonly KnowledgeReference[]> {
    this.lastQuery = query;
    return this.data.filter((item) =>
      query.reviewStatuses.includes(item.reviewStatus) &&
      (query.topics === undefined || query.topics.some((topic) => item.topics.includes(topic))) &&
      (query.targetPopulation === undefined || query.targetPopulation.some((target) => item.targetPopulation.includes(target))) &&
      (query.evidenceTiers === undefined || query.evidenceTiers.includes(item.evidenceTier))
    ).slice(0, query.limit);
  }
}

test("returns approved references by relevance and never includes candidates by default", async () => {
  const repository = new InMemoryKnowledgeRepository([
    makeReference("1", "Treinamento de força e hipertrofia", "approved"),
    makeReference("2", "Nutrição esportiva", "approved"),
    makeReference("3", "Musculação para força", "candidate"),
  ]);
  const result = await new SearchKnowledgeReferences(repository).execute({
    workspaceId: "workspace-1", query: "força musculação",
  });
  assert.deepEqual(result.references.map((item) => item.id), ["1"]);
  assert.deepEqual(repository.lastQuery?.reviewStatuses, ["approved"]);
});

test("allows candidates only when explicitly requested for review", async () => {
  const repository = new InMemoryKnowledgeRepository([
    makeReference("1", "Treinamento de força", "approved"),
    makeReference("2", "Treinamento de força avançado", "candidate"),
  ]);
  const result = await new SearchKnowledgeReferences(repository).execute({
    workspaceId: "workspace-1", query: "força", includeUnapproved: true,
  });
  assert.equal(result.references.length, 2);
  assert.deepEqual(result.appliedFilters.reviewStatuses, ["approved", "candidate", "in_review"]);
});

test("applies topic and population filters and bounded result limits", async () => {
  const repository = new InMemoryKnowledgeRepository([makeReference("1", "Força muscular", "approved")]);
  const service = new SearchKnowledgeReferences(repository);
  const result = await service.execute({
    workspaceId: "workspace-1", query: "força", topics: ["musculacao"],
    targetPopulation: ["adultos saudaveis"], limit: 1,
  });
  assert.equal(result.references.length, 1);
  await assert.rejects(() => service.execute({ workspaceId: "workspace-1", query: "força", limit: 21 }));
});

test("rejects blank query and workspace", async () => {
  const service = new SearchKnowledgeReferences(new InMemoryKnowledgeRepository([]));
  await assert.rejects(() => service.execute({ workspaceId: "", query: "força" }));
  await assert.rejects(() => service.execute({ workspaceId: "workspace-1", query: " -- " }));
});
