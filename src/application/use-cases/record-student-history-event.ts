import { createStudentHistoryEvent } from "../../domain/student-history.js";
import type { StudentHistoryEvent } from "../../domain/student-history.js";
import type { StudentHistoryRepository } from "../ports/student-history-repository.js";

export class RecordStudentHistoryEvent {
  public constructor(private readonly repository: StudentHistoryRepository) {}

  public async execute(input: StudentHistoryEvent): Promise<"created" | "duplicate"> {
    const event = createStudentHistoryEvent(input);
    // The adapter must enforce uniqueness for (workspaceId, id) atomically.
    return this.repository.append(event);
  }
}
