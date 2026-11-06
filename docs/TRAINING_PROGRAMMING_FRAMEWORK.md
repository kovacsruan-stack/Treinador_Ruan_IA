# Framework de Prescrição e Periodização

**Versão:** 0.1.0. **Estado:** rascunho para revisão do treinador; não ativar automaticamente antes de validação humana.

## Objetivo
Padronizar a coleta de dados, a proposta de treino e o acompanhamento para musculação, funcional adulto, funcional Kids e consultoria online. Este framework é uma síntese autoral, não uma reprodução de livros.

## 1. Verificações antes de prescrever
Classificar cada dado como confirmado, relatado, inferido, ausente ou desatualizado. Não converter ausência de registro em zero nem concluir que ausência de registro significa inatividade.

Checklist: objetivo, experiência, frequência possível, tempo por sessão, equipamentos, preferências, histórico recente, resposta às cargas, recuperação, dor/lesão/restrição relatada e data/fonte dos dados.

Se houver dor nova, sintomas preocupantes, restrição não esclarecida ou risco relevante, interromper a progressão automática e pedir esclarecimento/revisão profissional. Para Kids, exigir adequação etária, supervisão e validação de segurança. A observação remota tem limitações e deve ser explicitada.

## 2. Estrutura de periodização
- **Macrociclo:** horizonte amplo, objetivo, marcos de avaliação, restrições e critérios de sucesso.
- **Mesociclo:** bloco com foco, duração justificada, distribuição de sessões, variáveis-alvo, progressão/regressão e data de revisão.
- **Microciclo:** organização das sessões e recuperação em uma semana ou ciclo curto.
- **Sessão:** exercícios, ordem, séries, repetições/duração, intensidade ou alvo de esforço, intervalos, observações e regressões.

Não impor duração universal aos ciclos nem assumir que periodização complexa é sempre superior. A estrutura deve responder ao objetivo, calendário, experiência, recuperação e resposta observada.

## 3. Variáveis que o plano deve declarar
Objetivo; frequência; volume e unidade; intensidade/carga ou alvo de esforço; proximidade da falha quando pertinente; seleção e ordem dos exercícios; intervalo e densidade; amplitude, tempo e velocidade quando relevantes; critérios de progressão/regressão; recuperação e aderência.

Não preencher variáveis com falsa precisão quando os dados não permitem. Usar faixas e declarar hipóteses.

## 4. Catálogo de métodos
Registrar método, objetivo, nível apropriado, dose, requisitos técnicos, custo de fadiga, limitações, riscos, alternativa e fonte.
- Tradicional.
- Supersérie/bi-set.
- Circuito.
- Pirâmide.
- Drop set.
- Rest-pause.
- Cluster.
- Unilateral.
- Pliometria e potência.
- Treino intervalado.

A presença de um nome de método não prova superioridade. Métodos intensificadores são opcionais, não pré-requisitos. Selecionar pela adequação ao aluno, técnica, objetivo e recuperação.

O catálogo de exemplos para séries, repetições, intervalos e intensificadores está em [Presets de Treino e Intensificadores para MFIT](MFIT_TRAINING_PRESETS.md). Os presets são rascunhos para revisão, não prescrições universais nem DTOs do provedor.

## 5. Progressão e revisão
Antes de aumentar carga ou volume: confirmar execução e qualidade; validar os dados registrados; rever esforço, técnica, recuperação e sintomas relatados; fazer a menor alteração coerente; definir quando reavaliar. Se a resposta for desconhecida, não presumir tolerância. Se registros forem conflitantes, apresentar a divergência e pedir validação.

## 6. Fluxo de consultoria online
1. Onboarding: objetivo, rotina, equipamento, experiência, preferências e dados de segurança.
2. Verificação de completude e esclarecimento das lacunas.
3. Avaliação remota adequada ao contexto, explicitando limitações.
4. Proposta com justificativas, alternativas e critérios de progressão.
5. Revisão e aprovação do treinador antes de alteração no MFIT.
6. Check-in de execução, aderência, esforço, recuperação e dificuldades.
7. Revisão de períodos comparáveis, registro de decisão e auditoria.

Ausência de resposta não é prova de não adesão. Coletar apenas os dados necessários.

## 7. Nutrição e limites
A IA pode apoiar educação alimentar geral, organizar preferências e preparar perguntas para o nutricionista. Não deve gerar dieta individualizada/terapêutica, diagnosticar condições, prescrever tratamento ou tratar alegações comerciais como evidência. Encaminhar necessidades clínicas e ajustes nutricionais individuais ao nutricionista habilitado.

## 8. Modelo conceitual de plano
Identificação/versão/status; aluno; objetivos e restrições; fontes e completude dos dados; macrociclo e marcos; mesociclos e regras de revisão; microciclos e sessões; exercícios, séries, repetições, intensidade, esforço e intervalos; monitoramento; proveniência; flags de segurança; aprovador e data.

É um modelo interno conceitual, não DTO do MFIT. Não enviar ao MFIT sem mapeamento para schema oficial validado.

## Referências iniciais
- Prestes J. et al. *Prescrição e periodização do treinamento de força em academias*, 2ª ed., Manole, 2016: https://www.manole.com.br/prescricao-e-periodizacao-do-treinamento-de-forca-academias-2-edicao/p
- Currier BS et al. *Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews*, 2026. DOI 10.1249/MSS.0000000000003897: https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/
- ACSM, divulgação da posição de 2026: https://acsm.org/science-spotlight-acsm-releases-new-position-stand-on-resistance-training/
- Bompa TO, Haff GG. *Periodização: teoria e metodologia do treinamento*. Confirmar edição antes de citações específicas.

## Aprovação pendente
- [ ] Revisão do treinador.
- [ ] Revisão do módulo de educação nutricional por profissional habilitado.
- [ ] Testes para dados faltantes/conflitantes, Kids, dor e restrições.
- [ ] Testes de citação para impedir fontes e páginas inventadas.
