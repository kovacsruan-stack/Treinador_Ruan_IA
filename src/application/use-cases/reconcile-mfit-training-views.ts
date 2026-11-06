import { DomainError, assertNonEmptyString, isValidUtcTimestamp } from "../../domain/errors.js";

export type ReadCompleteness = "complete" | "partial" | "unknown";

export interface TrainingPlanProjection {
  readonly reference: string;
}

export interface MfitTrainingView {
  readonly plans: readonly TrainingPlanProjection[];
  readonly completeness: ReadCompleteness;
  readonly observedAt: string;
}

export interface TrainingViewReconciliation {
  readonly status: "consistent" | "divergent" | "inconclusive";
  readonly overviewOnly: readonly string[];
  readonly listOnly: readonly string[];
  readonly overviewCount: number | null;
  readonly listCount: number | null;
  readonly observedAt: string;
  readonly explanation: string;
}

function validateView(view: MfitTrainingView, field: string): void {
  if (!view || !Array.isArray(view.plans)) {
    throw new DomainError("VALIDATION_ERROR", `${field}.plans must be an array.`);
  }
  if (!["complete", "partial", "unknown"].includes(view.completeness)) {
    throw new DomainError("VALIDATION_ERROR", `${field}.completeness is invalid.`);
  }
  if (!isValidUtcTimestamp(view.observedAt)) {
    throw new DomainError("VALIDATION_ERROR", `${field}.observedAt must be a valid UTC ISO-8601 timestamp.`);
  }
  const references = new Set<string>();
  for (const plan of view.plans) {
    assertNonEmptyString(plan.reference, `${field}.plan.reference`);
    if (references.has(plan.reference)) {
      throw new DomainError("CONFLICT", `${field} contains duplicate plan references.`);
    }
    references.add(plan.reference);
  }
}

/**
 * Compares two independently retrieved MFIT projections without treating an
 * incomplete/unknown response as an authoritative empty collection.
 */
export function reconcileMfitTrainingViews(
  overview: MfitTrainingView,
  workoutList: MfitTrainingView,
): TrainingViewReconciliation {
  validateView(overview, "overview");
  validateView(workoutList, "workoutList");

  const observedAt = overview.observedAt > workoutList.observedAt
    ? overview.observedAt
    : workoutList.observedAt;

  if (overview.completeness !== "complete" || workoutList.completeness !== "complete") {
    return Object.freeze({
      status: "inconclusive",
      overviewOnly: Object.freeze([]),
      listOnly: Object.freeze([]),
      overviewCount: overview.completeness === "complete" ? overview.plans.length : null,
      listCount: workoutList.completeness === "complete" ? workoutList.plans.length : null,
      observedAt,
      explanation: "A reconciliação não é conclusiva porque pelo menos uma das leituras está incompleta ou tem completude desconhecida.",
    });
  }

  const overviewRefs = new Set(overview.plans.map((plan) => plan.reference));
  const listRefs = new Set(workoutList.plans.map((plan) => plan.reference));
  const overviewOnly = [...overviewRefs].filter((reference) => !listRefs.has(reference)).sort();
  const listOnly = [...listRefs].filter((reference) => !overviewRefs.has(reference)).sort();
  const divergent = overviewOnly.length > 0 || listOnly.length > 0;

  return Object.freeze({
    status: divergent ? "divergent" : "consistent",
    overviewOnly: Object.freeze(overviewOnly),
    listOnly: Object.freeze(listOnly),
    overviewCount: overview.plans.length,
    listCount: workoutList.plans.length,
    observedAt,
    explanation: divergent
      ? "As leituras completas do MFIT retornaram conjuntos diferentes. Preserve ambas as evidências e solicite reconciliação; não altere planos automaticamente."
      : "As duas leituras completas do MFIT retornaram o mesmo conjunto de planos.",
  });
}
