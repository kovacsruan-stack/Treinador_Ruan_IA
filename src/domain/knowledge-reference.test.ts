import test from "node:test";
import assert from "node:assert/strict";
import { createKnowledgeReference } from "./knowledge-reference.js";

const base = {
  id: "acsm-rt-2026",
  title: "Resistance Training Prescription for Healthy Adults",
  authors: ["Currier et al."],
  sourceType: "guideline" as const,
  evidenceTier: "guideline" as const,
  publishedYear: 2026,
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/",
  topics: ["musculacao", "hipertrofia", "forca"],
  targetPopulation: ["adultos saudaveis"],
  limitations: ["nao extrapolar diretamente para criancas ou populacoes clinicas"],
  reviewStatus: "candidate" as const,
  version: "1.0.0",
};

test("creates immutable candidate reference with provenance metadata", () => {
  const reference = createKnowledgeReference(base, "2026-11-06T12:00:00.000Z");
  assert.equal(reference.id, "acsm-rt-2026");
  assert.equal(reference.reviewStatus, "candidate");
  assert.equal(Object.isFrozen(reference), true);
  assert.equal(Object.isFrozen(reference.topics), true);
});

test("rejects non-HTTPS and malformed URLs", () => {
  assert.throws(() => createKnowledgeReference({ ...base, url: "http://example.com" }, "2026-11-06"));
  assert.throws(() => createKnowledgeReference({ ...base, url: "not-a-url" }, "2026-11-06"));
});

test("requires reviewer and review timestamp before approval", () => {
  assert.throws(() => createKnowledgeReference({ ...base, reviewStatus: "approved" }, "2026-11-06"));
  assert.doesNotThrow(() => createKnowledgeReference({
    ...base,
    reviewStatus: "approved",
    reviewerId: "owner",
    reviewedAt: "2026-11-06T12:00:00.000Z",
  }, "2026-11-06T12:00:00.000Z"));
});

test("rejects invalid year, empty topic and invalid timestamps", () => {
  assert.throws(() => createKnowledgeReference({ ...base, publishedYear: 2500 }, "2026-11-06"));
  assert.throws(() => createKnowledgeReference({ ...base, topics: [""] }, "2026-11-06"));
  assert.throws(() => createKnowledgeReference(base, "invalid"));
});
