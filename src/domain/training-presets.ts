import { DomainError, assertNonEmptyString } from "./errors.js";

export type PresetCategory = "traditional" | "intensifier" | "density" | "tempo" | "effort" | "superset";
export type TrainingAudience = "adult" | "kids";
export type SetInstructionKind = "standard" | "drop" | "rest_pause" | "warm_up" | "back_off" | "cluster";
export interface PresetSet {
  readonly label: string;
  readonly sets: number;
  readonly reps: string;
  readonly restSeconds: number;
  readonly kind: SetInstructionKind;
  readonly loadChangePercent?: number;
  readonly notes?: string;
}
export interface TrainingPreset {
  readonly id: string;
  readonly name: string;
  readonly category: PresetCategory;
  readonly goal: string;
  readonly audience: readonly TrainingAudience[];
  readonly difficulty: "beginner" | "intermediate" | "advanced";
  readonly defaultSets: readonly PresetSet[];
  readonly exerciseObservation: string;
  readonly safetyNotes: readonly string[];
  readonly evidenceNote: string;
  readonly requiresTrainerReview: boolean;
}

const presets: readonly TrainingPreset[] = [
  {
    id: "traditional-3x12", name: "Tradicional 3×12", category: "traditional", goal: "Prescrição simples e fácil de monitorar.",
    audience: ["adult", "kids"], difficulty: "beginner",
    defaultSets: [{ label: "Séries principais", sets: 3, reps: "12", restSeconds: 60, kind: "standard" }],
    exerciseObservation: "Realize 3 séries de 12 repetições com técnica controlada. Ajuste a carga para manter a execução e o esforço-alvo definidos pelo treinador.",
    safetyNotes: ["Definir carga, intervalo e amplitude conforme o aluno e o exercício."],
    evidenceNote: "Preset operacional, não uma faixa universal ideal para todos os objetivos.",
    requiresTrainerReview: false,
  },
  {
    id: "double-progression-3x8-12", name: "Progressão dupla 3×8–12", category: "traditional", goal: "Progredir repetições antes de aumentar a carga.",
    audience: ["adult"], difficulty: "beginner",
    defaultSets: [{ label: "Séries principais", sets: 3, reps: "8–12", restSeconds: 90, kind: "standard", notes: "Quando todas as séries atingirem 12 repetições com técnica e esforço-alvo preservados, reavaliar pequena progressão de carga." }],
    exerciseObservation: "Use uma carga que permita 8–12 repetições com técnica estável. Registre repetições e carga; só progrida após cumprir o critério definido.",
    safetyNotes: ["A progressão não é automática: conferir técnica, esforço, recuperação e sintomas."],
    evidenceNote: "Regra de progressão operacional que deve ser individualizada.",
    requiresTrainerReview: false,
  },
  {
    id: "ramp-up-plus-top-set", name: "Aquecimento + série principal", category: "traditional", goal: "Preparar o movimento antes das séries de trabalho.",
    audience: ["adult"], difficulty: "intermediate",
    defaultSets: [
      { label: "Aquecimento 1", sets: 1, reps: "10", restSeconds: 45, kind: "warm_up", notes: "Carga leve; não contar como série principal." },
      { label: "Aquecimento 2", sets: 1, reps: "5", restSeconds: 60, kind: "warm_up", notes: "Aumentar gradualmente se apropriado, sem fadiga excessiva." },
      { label: "Série principal", sets: 3, reps: "6–10", restSeconds: 120, kind: "standard" },
    ],
    exerciseObservation: "As séries de aquecimento preparam o movimento e não devem gerar fadiga desnecessária. As séries principais seguem a prescrição individual.",
    safetyNotes: ["Não usar cargas de aquecimento fixas em percentuais sem referência individual válida."],
    evidenceNote: "Organização prática; quantidade de aquecimentos depende do exercício, carga e aluno.",
    requiresTrainerReview: true,
  },
  {
    id: "drop-set-single", name: "Drop set simples", category: "intensifier", goal: "Aumentar o trabalho com transição rápida após uma série.",
    audience: ["adult"], difficulty: "advanced",
    defaultSets: [
      { label: "Série principal", sets: 1, reps: "8–12", restSeconds: 0, kind: "standard", notes: "Encerre ao atingir o alvo de esforço e preservar a técnica." },
      { label: "Redução 1", sets: 1, reps: "6–10", restSeconds: 10, kind: "drop", loadChangePercent: -20, notes: "Reduzir a carga aproximadamente 15–25%; transição rápida e segura." },
    ],
    exerciseObservation: "Após a série principal, reduza a carga cerca de 15–25% e continue com técnica controlada. Interrompa quando a execução se deteriorar. Use em exercício estável e de baixo risco.",
    safetyNotes: ["Uso seletivo; eleva esforço e fadiga aguda.", "Evitar em exercícios tecnicamente complexos, instáveis ou quando houver dor/restrição não esclarecida.", "A redução percentual é uma sugestão inicial, não uma regra universal."],
    evidenceNote: "Pode economizar tempo; evidência não demonstra superioridade universal em hipertrofia sobre séries tradicionais com volume/esforço comparáveis.",
    requiresTrainerReview: true,
  },
  {
    id: "drop-set-double", name: "Drop set duplo", category: "intensifier", goal: "Duas reduções de carga após a série principal.",
    audience: ["adult"], difficulty: "advanced",
    defaultSets: [
      { label: "Série principal", sets: 1, reps: "8–12", restSeconds: 0, kind: "standard" },
      { label: "Redução 1", sets: 1, reps: "6–10", restSeconds: 10, kind: "drop", loadChangePercent: -20 },
      { label: "Redução 2", sets: 1, reps: "6–10", restSeconds: 10, kind: "drop", loadChangePercent: -20, notes: "Aplicar nova redução em relação à carga imediatamente anterior." },
    ],
    exerciseObservation: "Série principal seguida de duas reduções graduais de carga, com pausas mínimas. Priorize execução; encerre antes da falha técnica.",
    safetyNotes: ["Maior custo de fadiga; usar pontualmente e revisar o volume total.", "Preferir máquinas ou exercícios estáveis; não usar automaticamente em Kids."],
    evidenceNote: "Método de intensificação opcional, sem superioridade universal comprovada.",
    requiresTrainerReview: true,
  },
  {
    id: "rest-pause", name: "Rest-pause", category: "intensifier", goal: "Acumular repetições adicionais com pausas curtas.",
    audience: ["adult"], difficulty: "advanced",
    defaultSets: [
      { label: "Série inicial", sets: 1, reps: "8–12", restSeconds: 20, kind: "standard" },
      { label: "Bloco adicional 1", sets: 1, reps: "3–5", restSeconds: 20, kind: "rest_pause" },
      { label: "Bloco adicional 2", sets: 1, reps: "2–4", restSeconds: 120, kind: "rest_pause" },
    ],
    exerciseObservation: "Faça a série inicial; descanse cerca de 15–30 segundos e realize blocos curtos adicionais, mantendo técnica e alvo de esforço. Não force repetições com compensação.",
    safetyNotes: ["Aplicar apenas a alunos experientes e em exercícios estáveis.", "Reduzir ou remover blocos adicionais se a técnica ou recuperação piorar."],
    evidenceNote: "Pode ser útil para eficiência temporal; resultados dependem do protocolo e do volume/esforço total.",
    requiresTrainerReview: true,
  },
  {
    id: "superset-antagonist", name: "Bi-set agonista/antagonista", category: "superset", goal: "Alternar exercícios de grupos musculares antagonistas para economizar tempo.",
    audience: ["adult"], difficulty: "intermediate",
    defaultSets: [
      { label: "A1", sets: 3, reps: "8–12", restSeconds: 15, kind: "standard", notes: "Executar A1 e seguir para A2." },
      { label: "A2", sets: 3, reps: "8–12", restSeconds: 90, kind: "standard", notes: "Após A2, descansar antes da próxima rodada." },
    ],
    exerciseObservation: "Alternar A1 e A2. A pausa entre exercícios é curta; respeite o intervalo maior após completar o par. Reduza carga se a qualidade cair.",
    safetyNotes: ["Confirmar que a combinação é segura e que os equipamentos estão disponíveis.", "Não combinar exercícios que prejudiquem técnica, equilíbrio ou segurança."],
    evidenceNote: "Pode reduzir o tempo da sessão, mas tende a elevar demanda perceptiva/metabólica em comparação com séries tradicionais.",
    requiresTrainerReview: false,
  },
  {
    id: "giant-set-3", name: "Tri-set (3 exercícios)", category: "superset", goal: "Executar três exercícios em sequência com descanso ao final da rodada.",
    audience: ["adult"], difficulty: "advanced",
    defaultSets: [
      { label: "A1", sets: 3, reps: "10–15", restSeconds: 10, kind: "standard" },
      { label: "A2", sets: 3, reps: "10–15", restSeconds: 10, kind: "standard" },
      { label: "A3", sets: 3, reps: "10–15", restSeconds: 90, kind: "standard", notes: "Descansar ao concluir os três exercícios." },
    ],
    exerciseObservation: "Complete A1, A2 e A3 em sequência e descanse ao final da rodada. Não sacrifique a técnica para manter o ritmo.",
    safetyNotes: ["Monitorar fadiga e disponibilidade de equipamentos.", "Não usar como padrão para iniciantes ou em exercícios que exigem alta precisão técnica."],
    evidenceNote: "Método de densidade; não significa automaticamente maior hipertrofia.",
    requiresTrainerReview: true,
  },
  {
    id: "pyramid-ascending", name: "Pirâmide crescente", category: "intensifier", goal: "Aumentar carga e reduzir repetições ao longo das séries.",
    audience: ["adult"], difficulty: "intermediate",
    defaultSets: [
      { label: "Série 1", sets: 1, reps: "12", restSeconds: 60, kind: "standard" },
      { label: "Série 2", sets: 1, reps: "10", restSeconds: 90, kind: "standard", notes: "Aumentar a carga somente se a execução permitir." },
      { label: "Série 3", sets: 1, reps: "8", restSeconds: 120, kind: "standard" },
    ],
    exerciseObservation: "Aumente a carga de forma gradual enquanto reduz as repetições. Não é obrigatório aumentar em todas as séries; técnica e esforço prevalecem.",
    safetyNotes: ["Evitar aumentos fixos sem conhecer a capacidade do aluno.", "Planejar o aquecimento separadamente quando necessário."],
    evidenceNote: "Uma forma de organizar carga e repetições; não é universalmente superior a séries tradicionais.",
    requiresTrainerReview: false,
  },
  {
    id: "tempo-3-1-1", name: "Tempo 3-1-1", category: "tempo", goal: "Padronizar a velocidade aproximada de execução.",
    audience: ["adult", "kids"], difficulty: "intermediate",
    defaultSets: [{ label: "Séries principais", sets: 3, reps: "8–12", restSeconds: 75, kind: "standard", notes: "3 s excêntrica, 1 s pausa, 1 s concêntrica controlada." }],
    exerciseObservation: "Use aproximadamente 3 segundos na fase excêntrica, 1 segundo de pausa e 1 segundo na fase concêntrica, sem perder controle ou amplitude confortável.",
    safetyNotes: ["Tempos são aproximações e não devem comprometer respiração, técnica ou segurança.", "Para Kids, adaptar à idade, tarefa e supervisão."],
    evidenceNote: "Controle de tempo é uma ferramenta de prescrição, não uma garantia de maior hipertrofia.",
    requiresTrainerReview: false,
  },
  {
    id: "rir-2-3", name: "Séries com 2–3 RIR", category: "effort", goal: "Regular esforço sem exigir falha muscular.",
    audience: ["adult"], difficulty: "intermediate",
    defaultSets: [{ label: "Séries principais", sets: 3, reps: "8–12", restSeconds: 90, kind: "standard", notes: "Finalizar com aproximadamente 2–3 repetições em reserva (RIR), se a estimativa for confiável." }],
    exerciseObservation: "Termine cada série estimando que ainda conseguiria 2–3 repetições com técnica adequada. Registre a estimativa; não force a falha para cumprir o preset.",
    safetyNotes: ["RIR é estimativa subjetiva e exige aprendizagem.", "Ajustar para iniciantes e populações que precisem de supervisão específica."],
    evidenceNote: "O posicionamento ACSM 2026 indica que a falha muscular não é necessária para obter benefícios em adultos saudáveis.",
    requiresTrainerReview: false,
  },
  {
    id: "cluster-sets", name: "Cluster sets", category: "density", goal: "Dividir uma série em pequenos blocos com micro pausas.",
    audience: ["adult"], difficulty: "advanced",
    defaultSets: [
      { label: "Bloco 1", sets: 1, reps: "3", restSeconds: 20, kind: "cluster" },
      { label: "Bloco 2", sets: 1, reps: "3", restSeconds: 20, kind: "cluster" },
      { label: "Bloco 3", sets: 1, reps: "3", restSeconds: 120, kind: "cluster" },
    ],
    exerciseObservation: "Divida o volume planejado em blocos curtos, com micro pausas programadas. Registre o total de repetições e preserve a velocidade e técnica pretendidas.",
    safetyNotes: ["Requer prescrição clara e monitoramento; não é necessário para a maioria dos alunos.", "Não usar em movimentos complexos sem competência técnica e supervisão adequadas."],
    evidenceNote: "A evidência não sustenta superioridade consistente para todos os resultados.",
    requiresTrainerReview: true,
  },
];

function freezePreset(preset: TrainingPreset): TrainingPreset {
  return Object.freeze({
    ...preset,
    audience: Object.freeze([...preset.audience]),
    defaultSets: Object.freeze(preset.defaultSets.map((set) => Object.freeze({ ...set }))),
    safetyNotes: Object.freeze([...preset.safetyNotes]),
  });
}

export const TRAINING_PRESETS: readonly TrainingPreset[] = Object.freeze(presets.map(freezePreset));

export function listTrainingPresets(options?: {
  readonly audience?: TrainingAudience;
  readonly category?: PresetCategory;
  readonly includeAdvanced?: boolean;
}): readonly TrainingPreset[] {
  return Object.freeze(TRAINING_PRESETS.filter((preset) =>
    (!options?.audience || preset.audience.includes(options.audience)) &&
    (!options?.category || preset.category === options.category) &&
    (options?.includeAdvanced !== false || preset.difficulty !== "advanced"),
  ));
}

export function getTrainingPreset(id: string): TrainingPreset {
  assertNonEmptyString(id, "id");
  const preset = TRAINING_PRESETS.find((item) => item.id === id);
  if (!preset) throw new DomainError("NOT_FOUND", `Training preset not found: ${id}.`);
  return preset;
}

export interface MfitExerciseDraft {
  readonly exerciseName: string;
  readonly sets: readonly {
    readonly label: string;
    readonly repetitions: string;
    readonly restSeconds: number;
    readonly notes: string;
  }[];
  readonly observation: string;
  readonly requiresTrainerReview: boolean;
}

/**
 * Creates a human-readable draft for the MFIT series/interval/observation fields.
 * This is not an MFIT API DTO and must not be sent directly to the provider.
 */
export function buildMfitPresetDraft(presetId: string, exerciseName: string): MfitExerciseDraft {
  assertNonEmptyString(exerciseName, "exerciseName");
  const preset = getTrainingPreset(presetId);
  const sets = preset.defaultSets.flatMap((group) => Array.from({ length: group.sets }, (_, index) => ({
    label: group.sets > 1 ? `${group.label} ${index + 1}` : group.label,
    repetitions: group.reps,
    restSeconds: group.restSeconds,
    notes: [
      group.kind === "drop" && group.loadChangePercent !== undefined ? `Redução sugerida de ${Math.abs(group.loadChangePercent)}% da carga anterior.` : "",
      group.notes ?? "",
    ].filter(Boolean).join(" "),
  })));
  const notes = [
    preset.exerciseObservation,
    `Método: ${preset.name}.`,
    ...preset.safetyNotes,
  ].join(" ");
  return Object.freeze({
    exerciseName: exerciseName.trim(),
    sets: Object.freeze(sets.map((set) => Object.freeze(set))),
    observation: notes,
    requiresTrainerReview: preset.requiresTrainerReview,
  });
}
