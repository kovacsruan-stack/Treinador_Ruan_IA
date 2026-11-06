import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { assessProfileCompleteness, type ProfileCompleteness, type ProfileField } from "../../domain/student-profile.js";

export interface StudentProfileReadPort {
  getProfileFields(tenantId: string, studentKey: string): Promise<readonly ProfileField[] | null>;
}

export class AssessStudentProfile {
  public constructor(private readonly profileReadPort: StudentProfileReadPort) {}

  public async execute(tenantId: string, studentKey: string): Promise<ProfileCompleteness> {
    assertNonEmptyString(tenantId, "tenantId");
    assertNonEmptyString(studentKey, "studentKey");
    const fields = await this.profileReadPort.getProfileFields(tenantId, studentKey);
    if (!fields) throw new DomainError("NOT_FOUND", "Student profile was not found in the requested tenant scope.");
    return assessProfileCompleteness(fields);
  }
}
