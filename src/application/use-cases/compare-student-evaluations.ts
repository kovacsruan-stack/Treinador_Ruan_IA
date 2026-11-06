import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { compareEvaluations, type EvaluationComparison, type StudentEvaluation } from "../../domain/evaluation.js";

export interface EvaluationReadPort {
  getEvaluation(tenantId: string, studentKey: string, evaluationId: string): Promise<StudentEvaluation | null>;
}

export interface CompareStudentEvaluationsInput {
  readonly tenantId: string;
  readonly studentKey: string;
  readonly previousEvaluationId: string;
  readonly currentEvaluationId: string;
}

export class CompareStudentEvaluations {
  public constructor(private readonly evaluationReadPort: EvaluationReadPort) {}

  public async execute(input: CompareStudentEvaluationsInput): Promise<EvaluationComparison> {
    assertNonEmptyString(input.tenantId, "tenantId");
    assertNonEmptyString(input.studentKey, "studentKey");
    assertNonEmptyString(input.previousEvaluationId, "previousEvaluationId");
    assertNonEmptyString(input.currentEvaluationId, "currentEvaluationId");

    const [previous, current] = await Promise.all([
      this.evaluationReadPort.getEvaluation(input.tenantId, input.studentKey, input.previousEvaluationId),
      this.evaluationReadPort.getEvaluation(input.tenantId, input.studentKey, input.currentEvaluationId),
    ]);
    if (!previous || !current) {
      throw new DomainError("NOT_FOUND", "One or both evaluations were not found in the requested tenant/student scope.");
    }
    return compareEvaluations(previous, current);
  }
}
