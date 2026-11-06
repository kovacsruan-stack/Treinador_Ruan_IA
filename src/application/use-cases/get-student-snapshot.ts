import { assertNonEmptyString } from "../../domain/errors.js";
import { validateActivityWindow } from "../../domain/student.js";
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
    return this.studentReadPort.getSnapshot(tenantId, studentName.trim(), safeWindow);
  }
}
