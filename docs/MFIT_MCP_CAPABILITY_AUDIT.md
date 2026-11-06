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

## Teste read-only de homologação
O treinador confirmou que o cadastro utilizado é fictício/de homologação e existe exclusivamente para testes da integração. Os dados pessoais e nomes dos programas foram omitidos deste documento por minimização. Escopo autorizado: leitura. Período consultado: 2026-10-10 a 2026-11-06. Nenhuma escrita ou notificação foi executada.

### Resultados técnicos observados
- Cadastro selecionado retornou status ativo.
- A visão de acompanhamento retornou zero sessões concluídas e zero dias ativos na janela consultada; também retornou uma data de última sessão registrada e um intervalo de dias desde esse registro. Esses números descrevem apenas os registros do MFIT na janela, não atividade fora do sistema.
- Um feedback quinzenal foi retornado como concluído. O resumo agregado indicou energia/disposição alta e intensidade percebida como muito leve. Resumo gerado não equivale a resposta bruta nem a liberação clínica.
- A listagem retornou dois programas como ativos, ambos com início futuro em relação à consulta. Os programas tinham quatro sessões por semana; um era de retomada progressiva com esforço controlado e o outro era mais extenso e incluía movimentos de condicionamento. Não foi confirmado se deveriam ser executados simultaneamente.
- A listagem de avaliações retornou registros concluídos e pendentes, e indicou a existência de mais resultados; paginação não foi concluída.

### Lacunas e inconsistências
- Coaching overview retornou lista de treinos ativos vazia, enquanto a listagem de treinos retornou dois programas ativos.
- As duas visões não foram tratadas como equivalentes nem uma foi escolhida silenciosamente como fonte correta.
- Medidas corporais, anamnese detalhada, respostas individuais, restrições e demais dados não foram validados nessas respostas. Isso não prova que não existam no MFIT.
- Detalhe de avaliação não validado; paginação incompleta.

### Avaliação técnica
O teste comprovou caminhos de leitura e identificou divergência entre projeções. A nota preliminar anterior de 7,5/10 é apenas avaliação exploratória, não métrica de cobertura ou prontidão de produção.

## Validação pendente
Leitura detalhada de perfil; schemas completos por ação; paginação; detalhe/comparação de avaliações; confirmação/cancelamento controlados em ambiente de homologação; expiração de tokens; idempotência em falhas; limites de taxa e indisponibilidade.

## Restrições
Não contornar limites MCP, presumir operações em lote, acessar banco/endpoints privados ou tratar ausência de registro como prova de ausência de atividade. Não usar dados de homologação como evidência de comportamento de alunos reais.
