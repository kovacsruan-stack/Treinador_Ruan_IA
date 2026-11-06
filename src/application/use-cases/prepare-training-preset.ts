import { DomainError, assertNonEmptyString } from "../../domain/errors.js";
import { buildMfitPresetDraft, getTrainingPreset, type MfitExerciseDraft, type TrainingAudience } from "../../domain/training-presets.js";

export type TrainingExperience = "beginner" | "intermediate" | "advanced";

export interface PrepareTrainingPresetInput {
  readonly presetId: string;
  readonly exerciseName: string;
  readonly audience: TrainingAudience;
  readonly experience: TrainingExperience;
  readonly reportedPainOrRestriction: boolean;
  readonly techniqueValidated: boolean;
}

export interface PreparedTrainingPreset {
  readonly draft: MfitExerciseDraft;
  readonly status: "ready_for_trainer_review" | "blocked_pending_assessment";
  readonly riskFlags: readonly string[];
  readonly rationale: readonly string[];
}

/**
 * Prepares a local draft only. It never calls MFIT or writes a workout.
 * Conservative gates prevent advanced intensifiers being selected for beginners,
 * Kids, or a student with unresolved pain/restriction.
 */
export class PrepareTrainingPreset {
  public execute(input: PrepareTrainingPresetInput): PreparedTrainingPreset {
    assertNonEmptyString(input.presetId, "presetId");
    assertNonEmptyString(input.exerciseName, "exerciseName");
    if (!["adult", "kids"].includes(input.audience) ||
        !["beginner", "intermediate", "advanced"].includes(input.experience) ||
        typeof input.reportedPainOrRestriction !== "boolean" ||
        typeof input.techniqueValidated !== "boolean") {
      throw new DomainError("VALIDATION_ERROR", "Preset selection context is invalid.");
    }

    const preset = getTrainingPreset(input.presetId);
    if (!preset.audience.includes(input.audience)) {
      throw new DomainError("UNSUPPORTED_OPERATION", "This preset is not available for the selected audience.");
    }

    const riskFlags: string[] = [];
    const rationale: string[] = [];
    const advancedMethod = preset.difficulty === "advanced" ||
      ["intensifier", "density", "superset"].includes(preset.category);

    if (input.audience === "kids" && advancedMethod) {
      throw new DomainError("UNSUPPORTED_OPERATION", "Advanced intensification is not available for Kids presets.");
    }
    if (input.experience === "beginner" && advancedMethod) {
      throw new DomainError("UNSUPPORTED_OPERATION", "Advanced intensification requires a more experienced trainee and trainer review.");
    }
    if (!input.techniqueValidated) {
      riskFlags.push("technique_not_validated");
      rationale.push("Confirmar domínio técnico do exercício antes de aprovar o preset.");
    }
    if (input.reportedPainOrRestriction) {
      riskFlags.push("reported_pain_or_restriction");
      rationale.push("Relato de dor/restrição exige esclarecimento e revisão profissional antes da prescrição.");
    }
    if (preset.requiresTrainerReview) {
      riskFlags.push("preset_requires_trainer_review");
      rationale.push("Este método exige revisão do treinador para volume, esforço, exercício e recuperação.");
    }

    const blocked = input.reportedPainOrRestriction && advancedMethod;
    if (blocked) rationale.push("Método avançado bloqueado até avaliação do relato e decisão do profissional responsável.");
    if (rationale.length === 0) rationale.push("Revisar carga, amplitude, intervalo e observações antes de transferir ao MFIT.");

    return Object.freeze({
      draft: buildMfitPresetDraft(input.presetId, input.exerciseName),
      status: blocked ? "blocked_pending_assessment" : "ready_for_trainer_review",
      riskFlags: Object.freeze(riskFlags),
      rationale: Object.freeze(rationale),
    });
  }
}
