import test from "node:test";
import assert from "node:assert/strict";
import { GetStudentTimeline } from "./get-student-timeline.js";
import type { StudentHistoryEvent } from "../../domain/student-history.js";
import type { StudentHistoryRepository } from "../ports/student-history-repository.js";

const event: StudentHistoryEvent = {
  id: "event-1", workspaceId: "workspace-1", studentKey: "student-1", type: "check_in",
  occurredAt: "2026-11-05T10:00:00.000Z", recordedAt: "2026-11-05T10:01:00.000Z",
  source: "trainer_report", confidence: "reported", completeness: "complete", summary: "Check-in",
};
function repository(list: StudentHistoryRepository["list"]): StudentHistoryRepository {
  return { append: async () => "created", list };
}
test("loads a scoped timeline with bounded pagination", async () => {
  const useCase = new GetStudentTimeline(repository(async (query) => {
    assert.equal(query.workspaceId, "workspace-1"); assert.equal(query.limit, 20); return [event];
  }));
  const result = await useCase.execute({ workspaceId: "workspace-1", studentKey: "student-1", limit: 20 });
  assert.equal(result.length, 1);
});
test("rejects invalid range and pagination before repository access", async () => {
  const useCase = new GetStudentTimeline(repository(async () => { throw new Error("must not execute"); }));
  await assert.rejects(useCase.execute({ workspaceId: "workspace-1", studentKey: "student-1", from: "2026-02-30T00:00:00.000Z" }), /UTC ISO-8601/);
  await assert.rejects(useCase.execute({ workspaceId: "workspace-1", studentKey: "student-1", limit: 201 }), /between 1 and 200/);
});
test("rejects repository records outside requested student/workspace", async () => {
  const useCase = new GetStudentTimeline(repository(async () => [{ ...event, studentKey: "other" }]));
  await assert.rejects(useCase.execute({ workspaceId: "workspace-1", studentKey: "student-1" }), /outside the requested scope/);
});

test("rejects repository records outside requested time boundaries", async () => {
  const useCase = new GetStudentTimeline(repository(async () => [event]));
  await assert.rejects(
    useCase.execute({
      workspaceId: "workspace-1", studentKey: "student-1",
      from: "2026-11-06T00:00:00.000Z",
    }),
    /outside the requested time range/,
  );
});
