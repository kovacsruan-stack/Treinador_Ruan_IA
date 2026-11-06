# Roadmap — Treinador Ruan IA

**Atualizado:** 2026-11-06  
**Escopo v1:** um proprietário, um workspace e uma conta MFIT.  
**Prioridade de produto:** produtividade operacional diária, histórico confiável dos alunos e automação segura.

## Decisões de produto confirmadas
- Produto integrado, priorizando produtividade operacional.
- Financeiro próprio como livro gerencial; MFIT é fonte oficial dos dados que pertencem ao MFIT.
- WhatsApp automático somente para finalidades, destinatários e modelos previamente autorizados, com consentimento válido e opt-out.
- Automação máxima em tarefas de baixo risco; aprovação humana para alterações MFIT, publicação de treinos, lançamentos/estornos financeiros e ações importantes.
- Especialistas de IA serão módulos lógicos com permissões limitadas. O orquestrador central não pode ultrapassar políticas determinísticas.
- Sem multiusuário, convites, equipe, SaaS billing ou múltiplas contas MFIT nesta primeira versão.

## Priorização executiva
1. **Primeiro: operação e contexto.** Histórico individual, tarefas, alertas, dashboard e resumo diário.
2. **Segundo: inteligência técnica.** Comparação de avaliações, progressão de cargas, análise de treinos, biblioteca e relatórios.
3. **Terceiro: gestão do negócio.** Financeiro integrado, inadimplência, previsão, retenção e horários.
4. **Quarto: escala de IA e automação.** Especialistas, orquestrador, WhatsApp, recorrências e monitoramento.

A ordem é deliberada: indicadores e previsões só devem existir quando houver fonte de dados, persistência, cobertura e histórico suficientes.

## Fase 0 — Fundação e segurança
- [x] Visão, escopo, arquitetura e auditoria inicial.
- [x] Capacidades conhecidas do MFIT MCP registradas.
- [x] Regras de aprovação, proveniência e segurança.
- [x] Política single-owner e isolamento por workspace no domínio.
- [x] Núcleo de domínio para alunos, treino, avaliações, carga, financeiro, tarefas, consentimento e auditoria.
- [x] Contratos iniciais de persistência financeira e tarefas.
- [x] Matriz de dependências, riscos e critérios de aceite das 20 funcionalidades.
- [ ] Threat model revisado com fluxos reais de dados e infraestrutura escolhida.
- [x] CI verde no commit d1cb41cd184070664447e0ede03d6ca2614e5c8d: typecheck aprovado e 185/185 testes aprovados; repetir após alterações de código.

## Fase 1 — Dados operacionais e histórico individual
**Objetivo:** criar uma visão confiável e auditável de cada aluno.
- [x] Modelo inicial de aluno, avaliação, monitoramento e eventos de relacionamento.
- [x] Proveniência de fatos e sinalização de completude em parte do domínio.
- [ ] Validar schemas exatos de leitura MFIT por ação, paginação, limites e erros.
- [ ] Persistir snapshots e eventos normalizados, com origem, timestamp, completude e correlation ID.
- [x] Domínio de eventos/timeline individual, proveniência, ordenação e validação de escopo; porta e caso de uso de leitura definidos.
- [x] Reconciliação de duas projeções de treinos MFIT, com distinção entre divergência real e leitura inconclusiva; testes automatizados incluídos.
- [x] Validação runtime de proveniência, completude e snapshots de atividade, com testes de limites.
- [x] Caso de uso de gravação de evento de histórico com validação de domínio e resultado idempotente do repositório.
- [ ] Implementar persistência concreta e timeline unificando dados MFIT e eventos próprios sem sobrescrita silenciosa.
- [ ] Busca de alunos com filtros e paginação no backend.
- [ ] Histórico de treinos, avaliações, presença, contatos, tarefas e ocorrências.
- [ ] Política LGPD de retenção, correção, exportação e exclusão.

**Aceite:** histórico apresenta fonte, data, período consultado, completude e lacunas; nenhum dado ausente é convertido em fato negativo.

## Fase 2 — Central de tarefas, alertas e dashboard
**Objetivo:** tornar a IA útil na rotina diária antes de automatizar comunicação.
- [x] Domínio e casos de uso iniciais de tarefas de acompanhamento.
- [ ] Persistência transacional de tarefas, eventos e deduplicação.
- [x] Regra de domínio para alertas de frequência com janela e bloqueio quando cobertura não é completa.
- [ ] Persistir alertas, configurar políticas por modalidade e conectar aos dados reais.
- [ ] Alertas de avaliação próxima/vencida conforme periodicidade definida pelo treinador.
- [x] Casos de uso para listar tarefas com ordenação determinística e validar limites, concluir/cancelar com atualização otimista.
- [ ] Central de tarefas e pendências com prioridade, prazo, filtros, conclusão e cancelamento.
- [x] Agregação inicial de dashboard para tarefas e alertas, com isolamento e frescor dos dados.
- [x] Caso de uso de dashboard operacional composto por repositórios de tarefas/alertas em paralelo, validação de escopo no backend e resumo interno; testes adicionados, execução CI pendente.
- [ ] Dashboard completo com alunos, avaliações, agenda e resumo financeiro.
- [ ] Exibir frescor, origem, período e falhas de integração em todos os cards.
- [x] Composição de resumo diário interno a partir do snapshot operacional, sem envio externo.
- [ ] Persistir, agendar e tornar a geração idempotente, com links para evidências.
- [ ] Preferências do resumo: horário, janela, categorias e itens dispensados.

**Aceite:** painel e resumo são reproduzíveis a partir de consultas; nenhuma mensagem externa é enviada nesta fase.

## Fase 3 — Inteligência técnica e evolução
**Objetivo:** apoiar decisões de treinamento sem substituir o julgamento profissional.
- [x] Comparação de avaliações compatíveis no domínio.
- [x] Análise descritiva de carga sessão-RPE no domínio.
- [x] Presets e referências técnicas iniciais.
- [ ] Persistir sessões planejadas e realizadas com vínculo ao aluno/plano.
- [ ] Comparação histórica de avaliações com protocolo, unidade e método compatíveis.
- [ ] Progressão de cargas baseada em dados realizados, esforço, aderência e revisão de segurança.
- [ ] Análise técnica de treinos: distribuição, volume definido, frequência, redundância e compatibilidade com objetivo/equipamentos.
- [ ] Biblioteca inteligente de exercícios com tags, equipamentos, padrões de movimento e revisão humana.
- [ ] Relatórios de evolução por aluno e período, com métricas e limitações.
- [ ] Aprovação humana para qualquer alteração de prescrição ou publicação no MFIT.

**Aceite:** recomendações explicam dados usados e critérios; dor/restrição não esclarecida bloqueia progressão automática; não há diagnóstico nem causalidade presumida.

## Fase 4 — Financeiro, retenção e agenda
**Objetivo:** oferecer visão gerencial consistente e decisões apoiadas em evidências.
- [x] Domínio financeiro BRL em centavos inteiros, status posted/reversed e origem manual/MFIT.
- [x] Casos de uso iniciais de registro e resumo financeiro com porta de persistência.
- [ ] Banco/migrations e adaptador financeiro transacional.
- [ ] Cadastro de contas a receber/pagar, vencimentos, pagamentos, categorias e fluxo de caixa.
- [ ] Adaptador/reconciliação MFIT com referência externa estável e prevenção de duplicidade.
- [ ] Análise de inadimplência por vencimento e estado conciliado, com exceções revisáveis.
- [ ] Previsão de faturamento com amostra mínima, sazonalidade e cenários explícitos.
- [ ] Retenção e cancelamentos por coorte, modalidade e período, usando status/motivos comprovados.
- [ ] Sinais de risco de evasão explicáveis, sem rótulo definitivo ou contato automático.
- [ ] Otimização de horários com capacidade, disponibilidade, modalidade e demanda; sugestão exige confirmação.

**Aceite:** saldos reconciliáveis, previsões com premissas e limitações, nenhuma cobrança ou alteração financeira automática sem aprovação.

## Fase 5 — Especialistas e orquestrador central
**Objetivo:** dividir responsabilidades sem multiplicar privilégios.
- [x] Contratos tipados de especialistas, registro sem duplicidade, classificação com limiar de confiança e orquestração determinística com autorização central.
- [ ] Contratos versionados de entrada/saída e ferramentas permitidas por especialista.
- [ ] Especialista de alunos/histórico.
- [ ] Especialista de treinamento/avaliação.
- [ ] Especialista financeiro.
- [ ] Especialista de agenda/operação.
- [ ] Especialista de comunicação.
- [x] Orquestrador central inicial: classificar intenção, selecionar especialista, montar contexto mínimo, validar proveniência e limitar saída; sem executar escritas externas.
- [ ] Orquestrador central integrado ao provedor de IA e casos de uso reais.
- [ ] Limites de custo, timeout, retry, circuit breaker, tracing e fallback.
- [ ] Avaliação offline com casos sintéticos e conjunto de regressão.
- [ ] Política determinística de autorização fora do modelo; especialistas não possuem credenciais externas próprias.

**Aceite:** toda ação é autorizada no backend, não pela resposta do modelo; respostas citam evidências internas e distinguem fato, inferência e recomendação.

## Fase 6 — WhatsApp autorizado e automações recorrentes
**Objetivo:** automatizar apenas fluxos comprovadamente seguros.
- [x] Política de domínio para consentimento, finalidade, template exato e limite diário.
- [ ] Selecionar e validar provedor oficial WhatsApp Business/API.
- [ ] Persistir evidência de consentimento, finalidade, versão do texto e revogação.
- [ ] Templates aprovados, opt-in/opt-out e bloqueio imediato após revogação.
- [ ] Outbox/fila transacional, idempotência, rate limit, retries e reconciliação de entrega.
- [ ] Prévia e aprovação humana para conteúdo variável, campanhas ou fora do escopo autorizado.
- [ ] Scheduler durável para tarefas e resumos recorrentes.
- [ ] Kill switch global e por categoria/destinatário.
- [ ] Piloto com números de teste e conteúdo sintético antes de qualquer envio real.

**Aceite:** consentimento é verificado novamente imediatamente antes do envio; jobs duplicados não geram duplicidade; falhas são rastreáveis e pausáveis.

## Fase 7 — Monitoramento, auditoria e produção controlada
- [x] Eventos de auditoria de domínio e política inicial de metadados minimizados.
- [ ] Auditoria append-only persistida para consultas, propostas, aprovações, jobs e efeitos externos.
- [ ] Métricas de disponibilidade, latência, falhas, filas, custos de IA e integrações.
- [ ] Alertas operacionais, dashboards técnicos e runbooks.
- [ ] Backup/restauração, migrações reversíveis e plano de rollback.
- [ ] Testes de segurança, isolamento, concorrência, carga e recuperação.
- [ ] Revisão LGPD específica para dados de crianças e dados sensíveis.
- [ ] Piloto individual com dados reais somente após aprovação dos controles.

## Dependências de infraestrutura ainda pendentes
Banco, migrations, backend/API, autenticação, hospedagem, provedor/modelo de IA, provedor oficial WhatsApp, scheduler e política de retenção. Não assumir fornecedor ou declarar integração ativa antes de decisão e validação.

## Regras de progresso
- Percentuais devem ser calculados por entregáveis verificáveis, não por intenção ou documentação isolada.
- Contratos TypeScript não significam persistência implementada.
- Domínio de autorização não significa envio WhatsApp ativo.
- Ferramentas MFIT identificadas não significam adaptador integrado.
- Nenhuma fase é considerada pronta sem testes de aceite e evidência no commit.
