import test from "node:test";
import assert from "node:assert/strict";
import { GetStudentSnapshot } from "./get-student-snapshot.js";
import type { StudentReadPort, StudentSnapshot } from "../ports/student-read-port.js";
import { createFact } from "../../domain/provenance.js";

const snapshot: StudentSnapshot = {
  student: { displayName: "Aluno de teste", status: "active", provider: "mfit" },
  activity: {
    window: { from: "2026-11-01", to: "2026-11-06" },
    completedSessions: createFact(3, "mfit_mcp", "observed", "2026-11-06T12:00:00.000Z", "complete"),
    lastRecordedSessionDate: createFact("2026-11-05", "mfit_mcp", "observed", "2026-11-06T12:00:00.000Z", "complete"),
    completeness: "complete",
    limitations: [],
  },
};

function useCase(result: StudentSnapshot): GetStudentSnapshot {
  const port: StudentReadPort = {
    async getSnapshot(tenantId, studentName, window) {
      assert.equal(tenantId, "workspace-1");
      assert.equal(studentName, "Aluno de teste");
      assert.deepEqual(window, { from: "2026-11-01", to: "2026-11-06" });
      return result;
    },
  };
  return new GetStudentSnapshot(port);
}

test("validates and freezes provider student snapshot", async () => {
  const result = await useCase(snapshot).execute(
    "workspace-1", " Aluno de teste ", { from: "2026-11-01", to: "2026-11-06" },
  );
  assert.equal(result.student.displayName, "Aluno de teste");
  assert.equal(result.activity.completedSessions?.value, 3);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.activity), true);
});

test("rejects unsupported student status from provider", async () => {
  await assert.rejects(
    useCase({ ...snapshot, student: { ...snapshot.student, status: "enrolled" as never } }).execute(
      "workspace-1", "Aluno de teste", { from: "2026-11-01", to: "2026-11-06" },
    ),
    /invalid provider, status or display name/,
  );
});

test("rejects invalid activity facts from provider", async () => {
  await assert.rejects(
    useCase({
      ...snapshot,
      activity: { ...snapshot.activity, completedSessions: createFact(-1, "mfit_mcp", "observed", "2026-11-06T12:00:00.000Z", "complete") },
    }).execute("workspace-1", "Aluno de teste", { from: "2026-11-01", to: "2026-11-06" }),
    /non-negative safe integer/,
  );
});
