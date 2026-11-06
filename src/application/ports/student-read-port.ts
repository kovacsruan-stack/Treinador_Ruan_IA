import type { ActivitySnapshot, StudentReference } from "../../domain/student.js";

export interface StudentSnapshot {
  readonly student: StudentReference;
  readonly activity: ActivitySnapshot;
}

export interface StudentReadPort {
  getSnapshot(studentName: string, window: { readonly from: string; readonly to: string }): Promise<StudentSnapshot>;
}
