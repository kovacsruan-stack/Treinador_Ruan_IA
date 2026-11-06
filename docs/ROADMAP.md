# Roadmap — Treinador Ruan IA

## Fase 0 — Fundação documental
- [x] Visão e escopo inicial.
- [x] Arquitetura híbrida conceitual.
- [x] Capacidades conhecidas do MFIT MCP registradas.
- [x] Regras de aprovação e segurança.
- [x] Primeiro teste read-only autorizado.
- [ ] Revisar documentação inicial no GitHub.

## Fase 1 — Auditoria e contratos
- [x] Inventariar ferramentas e famílias de operações a partir das descrições MCP disponíveis.
- [x] Documentar invariantes de paginação, preview, aprovação, confirmação e idempotência.
- [x] Definir contratos internos conceituais e modelo de erros.
- [x] Criar matriz de validação por ferramenta/operação.
- [ ] Obter schemas exatos de entrada/saída por ação.
- [ ] Testar paginação e limites em ambiente autorizado.
- [ ] Validar leitura detalhada de alunos, treinos e avaliações.
- [ ] Mapear erros, timeouts, expiração e idempotência em runtime.
- [ ] Criar fixtures sanitizadas e testes de contrato.

## Fase 2 — Núcleo de domínio
- [x] Modelar referência de aluno sem duplicar cadastro oficial (contrato de domínio inicial).
- [x] Implementar proveniência e confiança.
- [x] Implementar regras determinísticas iniciais para completude, avaliações e prescrição de treino.
- [x] Implementar política de aprovação e máquina de estados conceitual.
- [x] Definir contratos de persistência tenant-scoped para auditoria, aprovações e transações.
- [x] Definir evento de auditoria imutável com proteção básica contra metadados sensíveis.
- [x] Implementar caso de uso append-only de auditoria com validação de tenant e fronteira transacional.
- [ ] Persistir auditoria e aprovações em banco transacional.

## Fase 3 — Aplicação mínima
- [ ] Aprovar stack e arquitetura detalhada.
- [ ] Implementar autenticação/autorização.
- [ ] Implementar backend e adaptador MFIT.
- [ ] Implementar interface de consulta individual.
- [ ] Implementar histórico e observabilidade.

## Fase 4 — Inteligência de treinamento
- [ ] Análise de musculação.
- [ ] Funcional adulto.
- [ ] Funcional Kids.
- [ ] Revisão de treinos com validação humana.
- [ ] Alertas explicáveis e configuráveis.
- [ ] Base de conhecimento revisada.

## Fase 5 — Operações assistidas
- [ ] Preview/aprovação de notificações.
- [ ] Preview/aprovação de alterações de treino.
- [ ] Confirmação idempotente e auditoria.
- [ ] Cancelamento e tratamento de falhas ambíguas.
- [ ] Testes de segurança e recuperação.

## Fase 6 — Produção controlada
- [ ] Revisão LGPD.
- [ ] Threat modeling e testes de segurança.
- [ ] Backup e recuperação.
- [ ] Monitoramento e runbooks.
- [ ] Piloto limitado e critérios de rollback.

## Regra de progresso
Percentuais exigem critérios e evidências verificáveis. Documentação não conta como funcionalidade implementada. Itens não testados permanecem pendentes.

## Core domain foundation branch
- [x] Create strict TypeScript project configuration and CI workflow.
- [x] Implement provenance-aware student activity domain and read use-case port.
- [x] Implement explicit preview-bound approval policy and idempotent confirmation contract.
- [x] Implement training prescription validation and safety publication gates.
- [x] Add unit tests for domain and approval invariants.
- [x] Add tenant-scoped persistence ports, audit event contract and provider capability registry.
- [x] Add application use cases for evaluation comparison, profile completeness and training-plan summaries.
- [x] Add fail-closed capability policy for unverified provider operations.
- [x] Add deny-by-default role permission policy and approval timestamp validation.
- [x] Expand edge-case tests for calendar dates, immutability, audit metadata and uncertain write outcomes.
- [x] Add tenant-scoped append-only audit application use case and tests.
- [ ] Execute CI and fix any compile/test failures.
- [ ] Implement MFIT adapter only after exact action schemas are validated.
