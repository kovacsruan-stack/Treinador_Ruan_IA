# Framework de Anamnese, Avaliação Remota, Resultados e Gestão de Alunos

**Versão:** 0.1.0. **Estado:** rascunho para revisão profissional. Não usar como protocolo clínico nem como regra automática de diagnóstico.

## 1. Princípios
- Coletar apenas dados necessários para prescrição, segurança e acompanhamento.
- Registrar origem, data, unidade, método e confiança de cada dado.
- Separar relato do aluno, medida observada, cálculo e hipótese.
- Ausência de dado não significa resultado normal.
- Comparar avaliações apenas quando método, unidade, contexto e identidade do aluno forem compatíveis.
- Não inferir diagnóstico, lesão ou risco clínico a partir de questionário remoto.

## 2. Anamnese de onboarding
Seções sugeridas, com opção “não informado” e sem forçar resposta:
1. Objetivo principal e prioridades secundárias.
2. Histórico de exercício, experiência, rotina e disponibilidade.
3. Preferências, aversões, acessibilidade e equipamentos.
4. Histórico relevante de saúde informado voluntariamente, medicamentos e orientações profissionais quando pertinentes à segurança do exercício.
5. Dor, lesão, cirurgia, sintomas, restrições ou recomendação clínica relatada.
6. Sono, recuperação, estresse e barreiras à aderência.
7. Consentimento e ciência sobre limites da avaliação remota e uso dos dados.
8. Data de preenchimento e data de revisão.

Não coletar detalhes clínicos sem necessidade. Restringir acesso e retenção, pois dados de saúde são sensíveis pela LGPD.

## 3. Avaliação física presencial e remota
### Registro obrigatório
- Identificador da avaliação e do aluno.
- Data, autor e modalidade (presencial/remota/autorrelato).
- Protocolo/método, equipamento e condições.
- Métrica, valor, unidade e proveniência.
- Limitações, dados faltantes e validade do método para a população.
- Comparabilidade com avaliações anteriores.

### Remota
- Explicar que vídeo, fotos e medidas autorreferidas podem ter erro e não equivalem a avaliação presencial.
- Não inferir postura, amplitude, composição corporal ou diagnóstico clínico com precisão não validada.
- Evitar solicitar imagens íntimas ou dados excessivos; oferecer alternativa sem imagem.
- Não aplicar testes que exijam supervisão, equipamento ou ambiente seguro se isso não estiver disponível.
- Para crianças, exigir responsável/supervisão e protocolo apropriado à idade.

## 4. Análise de resultados de treino
Separar quatro conjuntos de dados:
1. **Planejado:** sessões, exercícios, séries, repetições, carga e esforço-alvo.
2. **Realizado:** o que foi de fato concluído, com data e fonte.
3. **Resposta relatada:** esforço percebido, recuperação, dor/sintomas e dificuldades.
4. **Resultado observado:** avaliações comparáveis e mudanças verificadas.

Indicadores possíveis, se houver dados confiáveis:
- Aderência = sessões realizadas / sessões planejadas no período definido.
- Volume prescrito e volume concluído, sem chamar volume externo de “volume efetivo” sem definição.
- Carga da sessão = duração em minutos × PSE da sessão, apenas quando ambos forem registrados pelo mesmo método.
- Tendência de métricas compatíveis, mostrando valor anterior, atual, delta, unidade e intervalo entre medidas.

Não declarar causalidade entre treino e mudança de medida. Peso, circunferência, estimativas de composição corporal e desempenho variam com erro de medida, hidratação, contexto e protocolo. Mostrar dados conflitantes e não completar lacunas por inferência.

## 5. Regras de revisão do plano
- Revisar aderência, qualidade técnica reportada, esforço, recuperação e objetivo antes de alterar o plano.
- Uma sessão não realizada não é, sozinha, prova de desmotivação.
- Uma melhora isolada não prova que o programa causou o resultado.
- Fazer alterações pequenas e explicáveis; registrar motivo, fonte e critério para reavaliar.
- Se houver dor nova, piora de sintomas ou restrição não esclarecida, bloquear progressão automática e solicitar avaliação apropriada.

## 6. Limites em lesões e recuperação
O sistema não diagnostica, não prescreve reabilitação clínica e não dá alta. Pode registrar relato, interromper sugestões automáticas, recomendar contato com profissional de saúde e ajudar o treinador a adaptar a comunicação dentro da orientação clínica documentada. Não definir “retorno liberado” com base apenas em ausência de dor relatada ou em um teste isolado.

## 7. Gestão e relacionamento com alunos
Registrar eventos de relacionamento com finalidade e data: onboarding, plano aprovado, check-in enviado/respondido, dúvida pendente, pausa solicitada, dificuldade relatada, avaliação agendada e cancelamento informado. Distinguir:
- status oficial do sistema de gestão;
- informação relatada pelo aluno;
- evento calculado a partir de registros;
- hipótese operacional para acompanhamento.

Alertas de inatividade ou risco de evasão são lembretes para contato respeitoso, não rótulos nem conclusões. Definir limiar, janela temporal e fonte; permitir revisão manual e correção de dados.

Indicadores de gestão possíveis: taxa de resposta a check-in, aderência documentada, retenção por coorte quando houver histórico confiável, tempo de resposta e motivos de cancelamento informados. Não criar score opaco ou penalizar aluno por ausência de resposta.

## 8. Aprovação e auditoria
Qualquer mudança enviada ao MFIT deve seguir leitura atualizada → preview explícito → aprovação do proprietário → confirmação idempotente → reconciliação do resultado. Nenhuma escrita é autorizada por este documento.

## 9. Fontes de partida
Consultar [Expansão da Biblioteca Técnica](REFERENCE_LIBRARY_EXPANSION.md) e [Framework de Prescrição e Periodização](TRAINING_PROGRAMMING_FRAMEWORK.md). Sínteses por capítulo e protocolos específicos só serão adicionados após acesso legal ao material, verificação da referência e revisão humana.
