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
- [ ] Modelar referências a alunos sem duplicar cadastro oficial.
- [ ] Implementar proveniência e confiança.
- [ ] Implementar regras determinísticas e consistência.
- [ ] Implementar auditoria e aprovação.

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
