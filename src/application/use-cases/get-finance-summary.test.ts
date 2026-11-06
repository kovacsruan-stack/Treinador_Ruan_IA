import test from "node:test";
import assert from "node:assert/strict";
import { GetFinanceSummary } from "./get-finance-summary.js";
import type { FinanceRepository } from "../ports/finance-repository.js";
import type { FinanceEntry } from "../../domain/finance.js";

const entries: FinanceEntry[] = [{
  id: "entry-1", workspaceId: "workspace-1", kind: "income", amountCents: 15000,
  currency: "BRL", category: "mensalidade", description: "Mensalidade",
  occurredAt: "2026-11-01T12:00:00.000Z", source: "manual", status: "posted",
  createdAt: "2026-11-01T12:00:00.000Z",
}];

const port: FinanceRepository = {
  async create() {},
  async findByExternalReference() { return null; },
  async listByPeriod(workspaceId) {
    assert.equal(workspaceId, "workspace-1");
    return entries;
  },
};

test("returns period totals for the requested workspace", async () => {
  const result = await new GetFinanceSummary(port).execute("workspace-1", {
    from: "2026-11-01", to: "2026-11-30",
  });
  assert.equal(result.totals.incomeCents, 15000);
  assert.equal(result.totals.netCents, 15000);
});

test("rejects invalid or reversed periods", async () => {
  const useCase = new GetFinanceSummary(port);
  await assert.rejects(useCase.execute("workspace-1", { from: "invalid", to: "2026-11-30" }), /valid dates/);
  await assert.rejects(useCase.execute("workspace-1", { from: "2026-12-01", to: "2026-11-01" }), /valid dates/);
});

test("rejects records returned outside the requested period", async () => {
  const outOfRangeRepository: FinanceRepository = {
    ...port,
    async listByPeriod() {
      return [{ ...entries[0]!, occurredAt: "2026-10-31T23:59:59.000Z" }];
    },
  };
  await assert.rejects(
    new GetFinanceSummary(outOfRangeRepository).execute("workspace-1", {
      from: "2026-11-01T00:00:00.000Z",
      to: "2026-11-30T23:59:59.999Z",
    }),
    /outside the requested period/,
  );
});

test("treats date-only end boundaries as inclusive through the end of day", async () => {
  const finalDayEntry: FinanceEntry = {
    ...entries[0]!,
    occurredAt: "2026-11-30T23:59:59.999Z",
  };
  const finalDayRepository: FinanceRepository = {
    ...port,
    async listByPeriod() { return [finalDayEntry]; },
  };
  const result = await new GetFinanceSummary(finalDayRepository).execute("workspace-1", {
    from: "2026-11-01",
    to: "2026-11-30",
  });
  assert.equal(result.totals.incomeCents, 15000);
  assert.equal(result.period.to, "2026-11-30T23:59:59.999Z");
});

test("rejects impossible calendar dates instead of normalizing them", async () => {
  const useCase = new GetFinanceSummary(port);
  await assert.rejects(
    useCase.execute("workspace-1", { from: "2026-02-30", to: "2026-03-31" }),
    /valid dates/,
  );
});

test("rejects period timestamps with offsets instead of canonical UTC", async () => {
  const useCase = new GetFinanceSummary(port);
  await assert.rejects(
    useCase.execute("workspace-1", {
      from: "2026-11-01T00:00:00-03:00",
      to: "2026-11-30T23:59:59-03:00",
    }),
    /valid dates/,
  );
});

test("rejects impossible clock times in period timestamps", async () => {
  const useCase = new GetFinanceSummary(port);
  await assert.rejects(
    useCase.execute("workspace-1", {
      from: "2026-11-01T25:00:00.000Z",
      to: "2026-11-30T23:59:59.999Z",
    }),
    /valid dates/,
  );
});
