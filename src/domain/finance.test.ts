import test from "node:test";
import assert from "node:assert/strict";
import { createFinanceEntry, summarizeFinancePeriod } from "./finance.js";
import type { FinanceEntry } from "./finance.js";

const entry = (overrides: Partial<FinanceEntry> = {}): FinanceEntry => createFinanceEntry({
  id: "entry-1", workspaceId: "workspace-1", kind: "income", amountCents: 12500,
  currency: "BRL", category: "mensalidade", description: "Mensalidade aluno",
  occurredAt: "2026-11-01T12:00:00.000Z", source: "manual", status: "posted",
  createdAt: "2026-11-01T12:00:00.000Z", ...overrides,
});

test("finance stores exact integer cents and summarizes net balance", () => {
  const result = summarizeFinancePeriod([
    entry(),
    entry({ id: "entry-2", kind: "expense", amountCents: 2500, category: "aluguel" }),
  ], "workspace-1");
  assert.deepEqual(result, { currency: "BRL", incomeCents: 12500, expenseCents: 2500, netCents: 10000, entryCount: 2 });
});

test("reversed entries do not affect balances", () => {
  const result = summarizeFinancePeriod([entry({ status: "reversed" })], "workspace-1");
  assert.equal(result.entryCount, 0);
  assert.equal(result.netCents, 0);
});

test("rejects fractional currency, missing MFIT reference and duplicate entries", () => {
  assert.throws(() => entry({ amountCents: 10.5 }), /positive safe integer/);
  assert.throws(() => entry({ source: "mfit_reconciliation", externalReference: undefined }), /external reference/);
  assert.throws(() => summarizeFinancePeriod([entry(), entry()], "workspace-1"), /Duplicate/);
});

test("prevents cross-workspace aggregation", () => {
  assert.throws(() => summarizeFinancePeriod([entry({ workspaceId: "other" })], "workspace-1"), /different workspaces/);
});

test("rejects malformed entries at the aggregation boundary", () => {
  assert.throws(() => summarizeFinancePeriod([
    { ...entry(), amountCents: -100 } as FinanceEntry,
  ], "workspace-1"), /positive safe integer/);
});

test("rejects aggregate values that exceed safe integer precision", () => {
  assert.throws(() => summarizeFinancePeriod([
    entry({ amountCents: Number.MAX_SAFE_INTEGER }),
    entry({ id: "entry-2", amountCents: 1 }),
  ], "workspace-1"), /exceeds safe integer precision/);
});

test("rejects timestamps without explicit UTC timezone", () => {
  assert.throws(() => entry({ occurredAt: "2026-11-01T12:00:00" }), /UTC ISO-8601/);
});

test("rejects impossible calendar dates in finance timestamps", () => {
  assert.throws(() => entry({ occurredAt: "2026-02-30T12:00:00.000Z" }), /UTC ISO-8601/);
});

test("rejects blank external references on manual entries", () => {
  assert.throws(() => entry({ externalReference: " " }), /externalReference/);
});
