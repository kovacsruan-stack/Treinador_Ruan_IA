import test from "node:test";
import assert from "node:assert/strict";
import { RegisterFinanceEntry } from "./register-finance-entry.js";
import type { FinanceRepository } from "../ports/finance-repository.js";
import type { FinanceEntry } from "../../domain/finance.js";

const makeEntry = (overrides: Partial<FinanceEntry> = {}): FinanceEntry => ({
  id: "entry-1", workspaceId: "workspace-1", kind: "income", amountCents: 15000,
  currency: "BRL", category: "mensalidade", description: "Mensalidade",
  occurredAt: "2026-11-01T12:00:00.000Z", source: "manual", status: "posted",
  createdAt: "2026-11-01T12:00:00.000Z", ...overrides,
});

function repository(existing: FinanceEntry | null = null) {
  const created: FinanceEntry[] = [];
  const port: FinanceRepository = {
    async create(entry) { created.push(entry); },
    async findByExternalReference() { return existing; },
    async listByPeriod() { return []; },
  };
  return { port, created };
}

test("registers a valid finance entry", async () => {
  const repo = repository();
  const result = await new RegisterFinanceEntry(repo.port).execute(makeEntry());
  assert.equal(result.id, "entry-1");
  assert.equal(repo.created.length, 1);
});

test("returns the same imported entry on an idempotent retry", async () => {
  const existing = makeEntry({ source: "mfit_reconciliation", externalReference: "mfit:123" });
  const repo = repository(existing);
  const result = await new RegisterFinanceEntry(repo.port).execute(existing);
  assert.deepEqual(result, existing);
  assert.equal(repo.created.length, 0);
});

test("rejects a different entry with an already used external reference", async () => {
  const existing = makeEntry({ source: "mfit_reconciliation", externalReference: "mfit:123" });
  const repo = repository(existing);
  await assert.rejects(
    new RegisterFinanceEntry(repo.port).execute(makeEntry({
      id: "entry-2", source: "mfit_reconciliation", externalReference: "mfit:123",
    })),
    /external reference already exists/,
  );
  assert.equal(repo.created.length, 0);
});

test("rejects idempotent retry when the same external reference has altered data", async () => {
  const existing = makeEntry({ source: "mfit_reconciliation", externalReference: "mfit:123" });
  const repo = repository(existing);
  await assert.rejects(
    new RegisterFinanceEntry(repo.port).execute(makeEntry({
      source: "mfit_reconciliation",
      externalReference: "mfit:123",
      amountCents: 99999,
    })),
    /different data/,
  );
  assert.equal(repo.created.length, 0);
});
