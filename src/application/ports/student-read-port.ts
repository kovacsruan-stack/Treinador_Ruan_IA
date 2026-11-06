import type { ActivitySnapshot, StudentReference } from "../../domain/student.js";

export interface StudentSnapshot {
  readonly student: StudentReference;
  readonly activity: ActivitySnapshot;
}

/** Every student lookup is scoped to the authenticated tenant at the persistence/provider boundary. */
export interface StudentReadPort {
  getSnapshot(
    tenantId: string,
    studentName: string,
    window: { readonly from: string; readonly to: string },
  ): Promise<StudentSnapshot>;
}
