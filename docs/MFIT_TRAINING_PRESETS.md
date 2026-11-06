# Presets de Treino e Intensificadores para MFIT

**Versão:** 0.1.0. **Estado:** presets sugeridos para revisão do treinador. Não são enviados automaticamente ao MFIT.

## Como o MFIT organiza a prescrição
A documentação pública do MFIT informa que o treinador pode detalhar séries, carga e intervalos, adicionar séries ou observações, reordenar séries e replicá-las para outros exercícios; exercícios podem ser combinados. Consulte:
- https://ajuda.mfitpersonal.com.br/ajuda/professor/como-ajustar-a-serie-a-carga-e-os-intervalos-dos-exercicios-no-app-da-mfit/
- https://pages.mfitpersonal.com.br/pages/prescricao-de-treinos.html

O catálogo interno gera um rascunho legível para esses campos. A estrutura `MfitExerciseDraft` não é um DTO oficial do MFIT. Nenhuma escrita é executada.

## Presets disponíveis
- **Tradicional 3×12:** três séries de 12 repetições.
- **Progressão dupla 3×8–12:** progredir repetições e revisar carga ao cumprir o critério.
- **Aquecimento + séries principais:** séries preparatórias separadas das séries de trabalho.
- **Drop set simples/duplo:** redução de carga após série principal, com transição curta.
- **Rest-pause:** série inicial e blocos adicionais com micro pausas.
- **Bi-set agonista/antagonista:** alternância de dois exercícios.
- **Tri-set:** três exercícios por rodada.
- **Pirâmide crescente:** aumentar gradualmente a carga e reduzir repetições quando a execução permitir.
- **Tempo 3-1-1:** referência aproximada para fases excêntrica, pausa e concêntrica.
- **2–3 RIR:** encerrar a série com repetições em reserva estimadas.
- **Cluster sets:** dividir repetições em blocos com pausas programadas.

O catálogo de código mantém categoria, objetivo, público, nível, séries, repetições, intervalo, notas, segurança e necessidade de revisão.

## Como escolher
1. Definir objetivo, experiência, equipamento e tolerância à fadiga.
2. Priorizar prescrição simples que possa ser monitorada.
3. Usar intensificadores seletivamente; não presumir superioridade sobre séries tradicionais.
4. Confirmar técnica, recuperação, dor/restrições e carga total antes de aprovar.
5. Registrar carga e repetições realmente executadas para comparar evolução.
6. Em Kids, não oferecer presets avançados de intensificação. Adaptar a atividade à idade, supervisão e desenvolvimento.
7. Não aplicar métodos avançados automaticamente quando há dor ou restrição não esclarecida.

## Interpretação da evidência
A posição ACSM de 2026 conclui que a falha muscular não é necessária para obter benefícios em adultos saudáveis e que a estrutura da série não demonstrou efeito consistente nos resultados primários. A síntese não justifica tratar dropset, rest-pause, pirâmides ou cluster como universalmente superiores.
- Currier BS et al. *Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews*. 2026. DOI: 10.1249/MSS.0000000000003897. https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/
- Zhang X et al. *Superset Versus Traditional Resistance Training Prescriptions: A Systematic Review and Meta-analysis*. Sports Medicine. 2025. https://pubmed.ncbi.nlm.nih.gov/39903375/
- *Effects of Advanced Resistance Training Systems on Muscle Hypertrophy and Strength in Recreationally Trained Adults: A Systematic Review and Meta-Analysis*. 2026. https://pubmed.ncbi.nlm.nih.gov/41718208/

## Nota de implementação
Os nomes e os formatos de série são modelos internos para revisão humana. A integração deve mapear esses modelos somente após validar o schema e as operações disponíveis no conector MFIT. Qualquer alteração externa deve seguir preview, aprovação explícita e confirmação idempotente.
