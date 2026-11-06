import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { summarizeWeeklyTraining, validateTrainingPlan } from "../../domain/training-plan.js";
import type { TrainingPlanReadPort, TrainingPlanSummary } from "../ports/training-plan-read-port.js";

export class GetTrainingPlanSummary {
  public constructor(private readonly trainingPlanReadPort: TrainingPlanReadPort) {}

  public async execute(tenantId: string, studentKey: string, planId: string): Promise<TrainingPlanSummary> {
    assertNonEmptyString(tenantId, "tenantId");
    assertNonEmptyString(studentKey, "studentKey");
    assertNonEmptyString(planId, "planId");
    const plan = await this.trainingPlanReadPort.getPlan(tenantId, studentKey, planId);
    if (!plan) throw new DomainError("NOT_FOUND", "Training plan was not found in the requested tenant/student scope.");
    const validPlan = validateTrainingPlan(plan);
    return Object.freeze({
      studentKey,
      planId: validPlan.planId,
      title: validPlan.title,
      startDate: validPlan.startDate,
      endDate: validPlan.endDate,
      weekly: summarizeWeeklyTraining(validPlan),
    });
  }
}
