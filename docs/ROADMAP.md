# Roadmap — Treinador Ruan IA

## Escopo confirmado da v1
Uso individual pelo proprietário: um usuário, uma instalação/workspace e uma conta MFIT. Multiusuário, equipe, papéis delegados, múltiplas contas e billing SaaS ficam fora do escopo até uma decisão futura.

## Fase 0 — Fundação documental
- [x] Visão, escopo e arquitetura inicial.
- [x] Capacidades conhecidas do MFIT MCP registradas.
- [x] Regras de aprovação e segurança.
- [x] Primeiro teste read-only autorizado.

## Fase 1 — Auditoria e contratos
- [x] Inventariar ferramentas e famílias de operações MCP.
- [x] Documentar paginação, preview, aprovação, confirmação e idempotência.
- [x] Definir contratos internos conceituais e modelo de erros.
- [x] Criar matriz de validação por ferramenta/operação.
- [ ] Obter schemas exatos de entrada/saída por ação.
- [ ] Testar paginação, limites, erros e idempotência em ambiente autorizado.
- [ ] Criar fixtures sanitizadas e testes de contrato.

## Fase 2 — Núcleo de domínio
- [x] Proveniência, confiança e completude.
- [x] Regras determinísticas iniciais para avaliações, perfil e prescrição.
- [x] Aprovação humana, máquina de estados e confirmação idempotente.
- [x] Contratos de persistência e auditoria append-only.
- [x] Caso de uso de auditoria com isolamento por workspace.
- [x] Catálogo bibliográfico inicial com fontes editoriais, ACSM e artigos científicos abertos.
- [x] Framework original em rascunho para prescrição, métodos, periodização e consultoria online.
- [x] Adicionada posição oficial ACSM 2026 sobre treinamento resistido.
- [x] Contrato tipado para metadados e revisão de referências técnicas.
- [x] Catálogo ampliado para anamnese, avaliação remota, monitoramento de carga, resultados, gestão/retenção e limites de atuação em lesões.
- [x] Contratos de domínio para avaliação remota, comparação de medidas compatíveis, aderência descritiva e carga sessão × PSE.
- [x] Catálogo tipado de presets de treino e intensificadores com séries, repetições, intervalos, observações e notas de segurança.
- [x] Geração de rascunho para campos documentados do MFIT sem afirmar compatibilidade com DTOs privados.
- [x] Caso de uso de preparação de preset com gates de segurança e testes.
- [x] Análise semanal descritiva de carga sessão-RPE, monotonia e strain com exclusões e limitações explícitas.
- [ ] Validar os indicadores com dados reais consistentes e revisão profissional antes de usar para decisões de prescrição.
- [ ] Validar e integrar presets com os schemas reais do conector MFIT após revisão humana.
- [x] Eventos tipados para gestão e relacionamento com alunos.
- [ ] Revisão profissional dos frameworks e validação de protocolos por população.
- [x] Implementar porta de repositório e busca lexical inicial com filtro padrão de fontes aprovadas.
- [ ] Implementar persistência concreta e busca semântica/embeddings com avaliação de relevância.
- [ ] Revisar e aprovar o framework de prescrição antes de ativar regras na IA.
- [x] Regras de governança, direitos autorais e limites para uso de conteúdo nutricional.
- [x] Política de autorização single-owner e testes.
- [ ] Persistir auditoria e aprovações em banco transacional.

## Fase 3 — Aplicação individual mínima
- [ ] Escolher stack de backend, banco e autenticação.
- [ ] Implementar login exclusivo do proprietário e sessões seguras.
- [ ] Implementar backend/API privada.
- [ ] Implementar adaptador MFIT após validar schemas exatos.
- [ ] Implementar consulta e busca individual de alunos.
- [ ] Implementar tela de detalhes, treinos e avaliações.
- [ ] Implementar histórico de análises e auditoria.

## Fase 4 — Inteligência de treinamento
- [ ] Análise de musculação.
- [ ] Funcional adulto.
- [ ] Funcional Kids.
- [ ] Revisão de treinos com validação humana.
- [ ] Alertas explicáveis e configuráveis.
- [ ] Obter materiais completos legalmente e criar sínteses originais revisadas.
- [ ] Implementar busca semântica com citações, versionamento e testes de recuperação.
- [ ] Base de conhecimento revisada.

## Fase 5 — Operações assistidas
- [ ] Preview/aprovação de notificações.
- [ ] Preview/aprovação de alterações de treino.
- [ ] Confirmação idempotente e auditoria.
- [ ] Reconciliação e cancelamento seguro quando suportados.
- [ ] Testes de segurança e recuperação.

## Fase 6 — Produção individual controlada
- [ ] Revisão LGPD e threat modeling.
- [ ] Backup e recuperação.
- [ ] Monitoramento e runbooks.
- [ ] Piloto individual e critérios de rollback.

## Regra de progresso
Percentuais exigem critérios e evidências verificáveis. Documentação não conta como funcionalidade implementada. Itens não testados permanecem pendentes.
