# MFIT MCP — Capability Audit

## Escopo
Registro das capacidades identificadas em auditoria funcional informada e testes realizados. Não substitui documentação oficial. Capacidades não testadas permanecem não validadas.

## Ferramentas identificadas
- mfit_clients
- mfit_groups
- mfit_exercises
- mfit_workouts
- mfit_evaluations
- mfit_notifications
- mfit_confirm_change
- mfit_cancel_send

## Capacidades relatadas
| Área | Capacidades | Limitações |
|---|---|---|
| Alunos | Busca/leitura de aluno específico e visão de acompanhamento | Sem listagem completa, exportação ou comparação global |
| Grupos | Busca, leitura e preview de criação/edição/renomeação; inclusão/remoção de até 20 alunos | Detalhe não retorna participantes |
| Exercícios | Categorias, busca, resolução de nomes, detalhe e preview de exercício customizado | Busca textual pode exigir resolução por ID; sem upload de vídeo |
| Treinos | Listagem/leitura por aluno e preview de alterações | Ler planos paginados integralmente e preservar tokens de edição |
| Avaliações | Listagem por aluno, detalhe, comparação de 2–3 avaliações do mesmo aluno/tipo e preview de envio online | Envio relatado como limitado ao tipo online |
| Notificações | Preview de push para aluno ou grupo | Envio imediato após confirmação; agendamento não demonstrado |
| Confirmação | Confirma alteração previamente apresentada | Token de confirmação e argumentos originais |
| Cancelamento | Cancela envio enfileirado antes do processamento | Requer operation_id |

## Protocolo de escrita
Preview → apresentação do impacto → aprovação explícita → confirmação da operação exata → verificação do resultado → auditoria. Não reutilizar aprovação para outra operação.

## Primeiro teste read-only
Aluno consultado: Emanuelen Reis Vieira. Escopo autorizado: leitura. Período do coaching overview: 2026-10-10 a 2026-11-06. Nenhuma escrita.

### Dados retornados
- Cadastro ativo, 31 anos, grupo “Familia e Amigos”, timezone America/Sao_Paulo.
- Visão de acompanhamento: 0 sessões concluídas e 0 dias ativos no período; último treino registrado em 2026-09-17; 50 dias desde o registro; período anterior com 1 sessão.
- Feedback quinzenal concluído em 2026-11-06: energia/disposição 5 e intensidade “Muito leve”. Resposta individual não acessível; resumo gerado não equivale à resposta bruta nem a liberação clínica.
- Dois treinos retornados como ativos, ambos com início em 2026-11-09:
  - “Mesociclo 01 - Retomada Progressiva”: quatro sessões A–D, perda de gordura, RPE 5–6, halteres ajustáveis e bandas, 24 séries semanais conforme metadados.
  - “Treino em Casa - Emagrecimento”: quatro sessões, 29 exercícios, incluindo agachamento com salto, polichinelo e burpee adaptado. Circuito exige avaliação de adequação individual.
- Cinco avaliações online retornadas: uma concluída mais recentemente e quatro pendentes. A listagem indicou mais resultados, mas paginação não foi concluída.
- Grupo “Familia e Amigos”: 2 membros; participantes não listados.

### Lacunas e inconsistências
- Coaching overview retornou active_workouts vazio, enquanto a listagem retornou dois planos ativos.
- Peso, altura, medidas, percentual de gordura, anamnese, dores/lesões, restrições, respostas individuais, preferências e atividade fora do MFIT não foram obtidos nessas respostas. Isso não prova que não existam no MFIT.
- Detalhe de avaliação não validado; paginação incompleta.

### Avaliação
Nota preliminar do teste técnico: 7,5/10.
Pontos positivos: leitura autorizada sem escrita; dados de cadastro, acompanhamento, treinos, avaliações e grupo identificados; lacunas e divergência detectadas.
Melhorias: paginação, schemas/detalhes de avaliações, normalização sem ocultar divergências, proveniência e testes automatizados.

## Validação pendente
Leitura detalhada de perfil; confirmação/cancelamento controlados; schemas completos; paginação; expiração de tokens; idempotência em falhas; limites de taxa e indisponibilidade.

## Restrições
Não contornar limites MCP, presumir operações em lote, acessar banco/endpoints privados ou tratar ausência de registro como prova de ausência de atividade.
