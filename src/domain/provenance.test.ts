import test from "node:test";
import assert from "node:assert/strict";
import { createFact } from "./provenance.js";
import { DomainError } from "./errors.js";

test("creates an immutable fact with valid provenance", () => {
  const fact = createFact(3, "mfit_mcp", "observed", "2026-11-06T20:00:00.000Z", "complete");
  assert.equal(fact.value, 3);
  assert.equal(Object.isFrozen(fact), true);
});

test("rejects non-UTC, malformed and impossible observation timestamps", () => {
  for (const observedAt of ["2026-11-06T20:00:00", "2026-02-30T20:00:00.000Z", "invalid"]) {
    assert.throws(
      () => createFact("x", "mfit_mcp", "observed", observedAt, "complete"),
      (error: unknown) => error instanceof DomainError && error.code === "VALIDATION_ERROR",
    );
  }
});

test("rejects invalid runtime provenance values", () => {
  assert.throws(() => createFact("x", "unknown" as never, "observed", "2026-11-06T20:00:00.000Z", "complete"));
  assert.throws(() => createFact("x", "mfit_mcp", "certain" as never, "2026-11-06T20:00:00.000Z", "complete"));
  assert.throws(() => createFact("x", "mfit_mcp", "observed", "2026-11-06T20:00:00.000Z", "missing" as never));
});
