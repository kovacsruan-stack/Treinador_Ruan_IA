import test from "node:test";
import assert from "node:assert/strict";
import { RecordStudentHistoryEvent } from "./record-student-history-event.js";
import type { StudentHistoryEvent } from "../../domain/student-history.js";
import type { StudentHistoryRepository } from "../ports/student-history-repository.js";

const event: StudentHistoryEvent = {
  id: "event-1", workspaceId: "workspace-1", studentKey: "student-1",
  type: "attendance_recorded", occurredAt: "2026-11-06T09:00:00.000Z",
  recordedAt: "2026-11-06T09:01:00.000Z", source: "trainer_report",
  confidence: "observed", completeness: "complete", summary: "Presença registrada.",
};

function setup(result: "created" | "duplicate" = "created") {
  const appended: StudentHistoryEvent[] = [];
  const repository: StudentHistoryRepository = {
    async append(value) { appended.push(value); return result; },
    async list() { return []; },
  };
  return { useCase: new RecordStudentHistoryEvent(repository), appended };
}

test("records a validated event", async () => {
  const ctx = setup();
  assert.equal(await ctx.useCase.execute(event), "created");
  assert.equal(ctx.appended.length, 1);
  assert.equal(ctx.appended[0]?.id, event.id);
});

test("returns duplicate without creating a second logical event", async () => {
  const ctx = setup("duplicate");
  assert.equal(await ctx.useCase.execute(event), "duplicate");
});

test("rejects invalid event before persistence", async () => {
  const ctx = setup();
  await assert.rejects(
    ctx.useCase.execute({ ...event, recordedAt: "2026-11-05T09:00:00.000Z" }),
    /cannot precede occurredAt/,
  );
  assert.equal(ctx.appended.length, 0);
});
