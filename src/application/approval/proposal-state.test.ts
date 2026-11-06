import test from "node:test";
import assert from "node:assert/strict";
import { allowedProposalTransitions, transitionProposal } from "./proposal-state.js";

test("allows the explicit approval and confirmation lifecycle", () => {
  assert.equal(transitionProposal("previewed", "awaiting_approval"), "awaiting_approval");
  assert.equal(transitionProposal("awaiting_approval", "approved"), "approved");
  assert.equal(transitionProposal("approved", "confirming"), "confirming");
  assert.equal(transitionProposal("confirming", "succeeded"), "succeeded");
});

test("blocks confirmation without approval and terminal state reuse", () => {
  assert.throws(() => transitionProposal("previewed", "confirming"));
  assert.throws(() => transitionProposal("succeeded", "confirming"));
  assert.deepEqual(allowedProposalTransitions("cancelled"), []);
});
