import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { createActivitySnapshot, createStudentReference, validateActivityWindow } from "../../domain/student.js";
import type { StudentReadPort, StudentSnapshot } from "../ports/student-read-port.js";

export class GetStudentSnapshot {
  public constructor(private readonly studentReadPort: StudentReadPort) {}

  public async execute(
    tenantId: string,
    studentName: string,
    window: { readonly from: string; readonly to: string },
  ): Promise<StudentSnapshot> {
    assertNonEmptyString(tenantId, "tenantId");
    assertNonEmptyString(studentName, "studentName");
    const safeWindow = validateActivityWindow(window);
    const result = await this.studentReadPort.getSnapshot(tenantId, studentName.trim(), safeWindow);
    if (!result || typeof result !== "object" || !result.student || !result.activity) {
      throw new DomainError("VALIDATION_ERROR", "Student provider returned an invalid snapshot.");
    }
    return Object.freeze({
      student: createStudentReference(result.student),
      activity: createActivitySnapshot(result.activity),
    });
  }
}
