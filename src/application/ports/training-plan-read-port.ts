import type { TrainingPlan, WeeklyTrainingSummary } from "../../domain/training-plan.js";

export interface TrainingPlanReadPort {
  getPlan(tenantId: string, studentKey: string, planId: string): Promise<TrainingPlan | null>;
}

export interface TrainingPlanSummary {
  readonly studentKey: string;
  readonly planId: string;
  readonly title: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly weekly: WeeklyTrainingSummary;
}
