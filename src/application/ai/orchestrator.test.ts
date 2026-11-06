import test from "node:test";
import assert from "node:assert/strict";
import { SingleOwnerAccessPolicy } from "../authorization/access-policy.js";
import { AgentRegistry } from "./agent-registry.js";
import { TrainerRuanOrchestrator } from "./orchestrator.js";
import type { AgentSpecialist, IntentClassifier } from "./agent-contracts.js";

const actor = { workspaceId: "workspace-1", actorId: "owner-1" };
const answer = {
  summary: "Há dados suficientes para revisar o acompanhamento.",
  recommendations: ["Conferir os registros mais recentes."],
  limitations: ["A consulta não substitui a avaliação profissional."],
  evidence: [{
    reference: "synthetic:event-1", source: "internal_record" as const,
    observedAt: "2026-11-06T10:00:00.000Z", completeness: "complete" as const,
    description: "Evento sintético de teste.",
  }],
  requiresHumanReview: true,
};

function specialist(overrides: Partial<AgentSpecialist> = {}): AgentSpecialist {
  return {
    intent: "student_context",
    requiredPermission: "student.read",
    async execute() { return answer; },
    ...overrides,
  };
}

function orchestrator(
  classification: Awaited<ReturnType<IntentClassifier["classify"]>>,
  experts: readonly AgentSpecialist[] = [specialist()],
) {
  const classifier: IntentClassifier = { async classify() { return classification; } };
  const policy = new SingleOwnerAccessPolicy({ ownerActorId: "owner-1", workspaceId: "workspace-1" });
  return new TrainerRuanOrchestrator(classifier, new AgentRegistry(experts), policy);
}

test("routes a high-confidence request to its specialist", async () => {
  const result = await orchestrator({ intent: "student_context", confidence: 0.95 }).execute({
    actor, query: "Como está o acompanhamento deste aluno?",
  });
  assert.equal(result.status, "answered");
  if (result.status === "answered") {
    assert.equal(result.intent, "student_context");
    assert.equal(result.answer.requiresHumanReview, true);
  }
});

test("asks for clarification when classifier confidence is insufficient", async () => {
  const result = await orchestrator({
    intent: "student_context", confidence: 0.4, clarificationQuestion: "Qual aluno?",
  }).execute({ actor, query: "Analise isso." });
  assert.deepEqual(result, { status: "clarification_required", question: "Qual aluno?" });
});

test("does not invoke specialist for another actor or workspace", async () => {
  let called = false;
  const expert = specialist({ async execute() { called = true; return answer; } });
  const instance = orchestrator({ intent: "student_context", confidence: 0.99 }, [expert]);
  await assert.rejects(instance.execute({
    actor: { ...actor, actorId: "other-user" }, query: "Consultar aluno",
  }));
  assert.equal(called, false);
});

test("rejects duplicate specialist registrations", () => {
  assert.throws(() => new AgentRegistry([specialist(), specialist()]), /Duplicate specialist/);
});

test("rejects invalid specialist evidence rather than presenting it as fact", async () => {
  const invalidExpert = specialist({
    async execute() {
      return { ...answer, evidence: [{ ...answer.evidence[0]!, observedAt: "not-a-date" }] };
    },
  });
  await assert.rejects(
    orchestrator({ intent: "student_context", confidence: 0.99 }, [invalidExpert]).execute({
      actor, query: "Consultar aluno",
    }),
    /invalid provenance/,
  );
});

test("rejects oversized user input before classification", async () => {
  let called = false;
  const classifier: IntentClassifier = { async classify() { called = true; return { intent: null, confidence: 0 }; } };
  const instance = new TrainerRuanOrchestrator(
    classifier, new AgentRegistry([]),
    new SingleOwnerAccessPolicy({ ownerActorId: "owner-1", workspaceId: "workspace-1" }),
  );
  await assert.rejects(instance.execute({ actor, query: "x".repeat(4_001) }), /must not exceed/);
  assert.equal(called, false);
});

test("rejects whitespace-only requests before classification", async () => {
  let called = false;
  const classifier: IntentClassifier = { async classify() { called = true; return { intent: null, confidence: 0 }; } };
  const instance = new TrainerRuanOrchestrator(
    classifier, new AgentRegistry([]),
    new SingleOwnerAccessPolicy({ ownerActorId: "owner-1", workspaceId: "workspace-1" }),
  );
  await assert.rejects(instance.execute({ actor, query: "   " }), /query must be a non-empty string/);
  assert.equal(called, false);
});

test("specialists cannot disable mandatory trainer review", async () => {
  const noReviewExpert = specialist({
    async execute() { return { ...answer, requiresHumanReview: false }; },
  });
  const result = await orchestrator(
    { intent: "student_context", confidence: 0.99 }, [noReviewExpert],
  ).execute({ actor, query: "Consultar aluno" });
  assert.equal(result.status, "answered");
  if (result.status === "answered") assert.equal(result.answer.requiresHumanReview, true);
});
