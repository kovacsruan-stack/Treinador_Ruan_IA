import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAutomationProposal } from "./automation-policy.js";
import type { AutomationProposal } from "./automation-policy.js";

const proposal = (overrides: Partial<AutomationProposal> = {}): AutomationProposal => ({
  id: "automation-1", workspaceId: "workspace-1", action: "create_follow_up_task",
  risk: "low", summary: "Criar tarefa de acompanhamento", idempotencyKey: "idem-1",
  createdAt: "2026-11-06T12:00:00.000Z", ...overrides,
});

test("allows pre-authorized low-risk internal automation", () => {
  assert.equal(evaluateAutomationProposal(proposal(), true).allowed, true);
});

test("requires approval for important actions regardless of pre-authorization", () => {
  const decision = evaluateAutomationProposal(proposal({ action: "record_financial_entry" }), true);
  assert.equal(decision.allowed, false);
  assert.equal(decision.requiresHumanApproval, true);
});

test("requires approval for high and elevated risk actions", () => {
  assert.equal(evaluateAutomationProposal(proposal({ risk: "high" }), true).requiresHumanApproval, true);
  assert.equal(evaluateAutomationProposal(proposal({ risk: "elevated" }), true).requiresHumanApproval, true);
});

test("does not allow automation outside its authorized scope", () => {
  assert.equal(evaluateAutomationProposal(proposal(), false).allowed, false);
});

test("rejects timestamps without timezone and impossible calendar dates", () => {
  assert.throws(() => evaluateAutomationProposal(proposal({ createdAt: "2026-11-06T12:00:00" }), true), /UTC ISO-8601/);
  assert.throws(() => evaluateAutomationProposal(proposal({ createdAt: "2026-02-30T12:00:00.000Z" }), true), /UTC ISO-8601/);
});
