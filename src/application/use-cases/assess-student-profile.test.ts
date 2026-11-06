import test from "node:test";
import assert from "node:assert/strict";
import { AssessStudentProfile, type StudentProfileReadPort } from "./assess-student-profile.js";

test("assesses profile completeness using tenant-scoped port", async () => {
  let requestedTenant = "";
  const port: StudentProfileReadPort = {
    getProfileFields: async (tenantId) => {
      requestedTenant = tenantId;
      return [
        { key: "goal", label: "Objetivo", status: "present", requiredFor: ["training"] },
        { key: "restrictions", label: "Restrições", status: "not_assessed", requiredFor: ["training"] },
      ];
    },
  };
  const result = await new AssessStudentProfile(port).execute("tenant-1", "student-1");
  assert.equal(requestedTenant, "tenant-1");
  assert.equal(result.percentage, 50);
  assert.equal(result.notAssessed, 1);
});
