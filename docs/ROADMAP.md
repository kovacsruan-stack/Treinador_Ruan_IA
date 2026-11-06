# Roadmap — Treinador Ruan IA

## Decisões confirmadas para a próxima evolução
- Produto integrado, priorizando produtividade operacional diária.
- Financeiro próprio, com reconciliação MFIT apenas quando os dados e capacidades forem comprovados.
- WhatsApp automático somente para mensagens, finalidades e modelos previamente autorizados, com consentimento válido e limites.
- Automação máxima em tarefas de baixo risco; aprovação humana para alterações no MFIT, publicação de treinos, lançamentos financeiros, estornos e ações de alto risco.
- Primeira versão continua single-owner: um operador, um workspace e uma conta MFIT.

## Fase 0 — Fundação documental
- [x] Visão, escopo, arquitetura e auditoria inicial.
- [x] Capacidades conhecidas do MFIT MCP registradas.
- [x] Regras de aprovação e segurança.
- [x] Primeiro teste read-only autorizado.

## Fase 1 — Auditoria e contratos
- [x] Inventário das ferramentas MCP e famílias de operações.
- [x] Contratos internos conceituais, proveniência e modelo de erros.
- [ ] Validar schemas exatos de entrada/saída por ação MFIT.
- [ ] Testar paginação, limites, erros e idempotência em ambiente autorizado.
- [ ] Criar fixtures sanitizadas e testes de contrato.

## Fase 2 — Núcleo de domínio
- [x] Perfil, avaliações, prescrição, carga e base de conhecimento.
- [x] Aprovação humana, máquina de estados, confirmação idempotente e auditoria.
- [x] Política single-owner.
- [x] Financeiro próprio em BRL com valores inteiros em centavos, estados posted/reversed, origem manual/MFIT e resumo segregado por workspace.
- [x] Política de automação por risco, com bloqueio/aprovação para ações importantes.
- [x] Autorização de mensagens automáticas por consentimento, finalidade, template allowlist e limite diário.
- [x] Casos de uso financeiros para registrar lançamento e consultar resumo por período, com porta de persistência, proteção de idempotência por referência externa e validação dos limites do período.
- [x] Domínio e casos de uso para tarefas de acompanhamento, com idempotência, prioridade, prazo, escopo por workspace e transições seguras para concluir/cancelar.
- [x] Contratos de persistência documentados para financeiro e tarefas, incluindo unicidade, índices, atomicidade e testes concorrentes requeridos.
- [ ] Persistência transacional concreta para financeiro, tarefas, consentimentos, automações e auditoria.
- [ ] Reconciliação financeira com MFIT após validação dos dados disponíveis e prevenção de duplicidade.
- [ ] Política de retenção, exclusão e trilha de consentimento revisada para LGPD.

## Fase 3 — Aplicação integrada mínima
- [ ] Escolher banco, backend/API e autenticação.
- [ ] Implementar login exclusivo do proprietário e sessões seguras.
- [ ] Implementar dashboard operacional: prioridades, alunos, tarefas e pendências.
- [ ] Implementar adaptador MFIT somente após validar schemas reais.
- [ ] Implementar leitura e busca individual de alunos, treinos e avaliações.
- [ ] Persistir histórico, propostas, aprovações, lançamentos e auditoria.
- [ ] Implementar visão financeira: receitas, despesas, fluxo por período e conciliação.

## Fase 4 — Inteligência de treinamento e relacionamento
- [ ] Auditoria de treinos de musculação, funcional adulto e Kids.
- [ ] Alertas explicáveis e configuráveis, sem inferir fatos ausentes.
- [ ] Fila diária de alunos que precisam de atenção, alimentada por tarefas e eventos persistidos.
- [ ] Tarefas de acompanhamento e automações recorrentes.
- [ ] Revisão profissional dos frameworks e protocolos por população.

## Fase 5 — Comunicação e automações controladas
- [ ] Selecionar e validar provedor oficial de WhatsApp Business/API.
- [ ] Implementar gestão de opt-in/opt-out, prova de consentimento e templates aprovados.
- [ ] Implementar fila, rate limit, janela/regras do provedor, retry seguro e reconciliação de entrega.
- [ ] Habilitar envio automático apenas para categorias e modelos previamente autorizados.
- [ ] Exigir aprovação humana para mensagens fora do escopo autorizado, campanhas, conteúdo sensível ou alto volume.
- [ ] Implementar automações com idempotência, trilha de execução, pausa e kill switch.
- [ ] Testar segurança, consentimento, duplicidade e recuperação de falhas.

## Fase 6 — Produção individual controlada
- [ ] Revisão LGPD e threat modeling.
- [ ] Backup e recuperação testados.
- [ ] Observabilidade, alertas operacionais e runbooks.
- [ ] Piloto individual, critérios de rollback e validação de ponta a ponta.

## Regra de progresso
Percentuais exigem critérios e evidências verificáveis. Contratos e testes de domínio não significam que banco, integração externa, envio real ou interface estejam implementados.
