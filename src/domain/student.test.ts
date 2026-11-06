import test from "node:test";
import assert from "node:assert/strict";
import { createActivitySnapshot, describeActivityAbsence, validateActivityWindow } from "./student.js";
import { createFact } from "./provenance.js";

test("does not convert missing session count into zero", () => {
  const snapshot = createActivitySnapshot({
    window: { from: "2026-10-01", to: "2026-10-28" },
    completedSessions: null,
    lastRecordedSessionDate: null,
    completeness: "unknown",
    limitations: [],
  });
  assert.match(describeActivityAbsence(snapshot), /Não há um valor confiável/);
});

test("clearly distinguishes zero MFIT records from real-world inactivity", () => {
  const snapshot = createActivitySnapshot({
    window: { from: "2026-10-01", to: "2026-10-28" },
    completedSessions: createFact(0, "mfit_mcp", "observed", "2026-10-29T10:00:00Z", "partial"),
    lastRecordedSessionDate: null,
    completeness: "partial",
    limitations: [],
  });
  assert.match(describeActivityAbsence(snapshot), /não comprova ausência de atividade fora do MFIT/i);
});

test("rejects reversed or invalid activity windows", () => {
  assert.throws(() => validateActivityWindow({ from: "2026-11-01", to: "2026-10-01" }));
  assert.throws(() => validateActivityWindow({ from: "invalid", to: "2026-10-01" }));
});

test("rejects invalid completeness and malformed limitations", () => {
  const base = {
    window: { from: "2026-10-01", to: "2026-10-28" },
    completedSessions: null,
    lastRecordedSessionDate: null,
    completeness: "complete" as const,
    limitations: [],
  };
  assert.throws(() => createActivitySnapshot({ ...base, completeness: "missing" as never }));
  assert.throws(() => createActivitySnapshot({ ...base, limitations: [" "] }));
  assert.throws(() => createActivitySnapshot({ ...base, limitations: Array.from({ length: 21 }, () => "limitation") }));
});

test("validates session count as a safe integer and date-only session values", () => {
  const base = {
    window: { from: "2026-10-01", to: "2026-10-28" },
    lastRecordedSessionDate: null,
    completeness: "complete" as const,
    limitations: [],
  };
  assert.throws(() => createActivitySnapshot({
    ...base,
    completedSessions: createFact(Number.MAX_SAFE_INTEGER + 1, "mfit_mcp", "observed", "2026-10-29T10:00:00Z", "complete"),
  }));
  assert.throws(() => createActivitySnapshot({
    ...base,
    completedSessions: null,
    lastRecordedSessionDate: createFact("2026-02-30", "mfit_mcp", "observed", "2026-10-29T10:00:00Z", "complete"),
  }));
});
