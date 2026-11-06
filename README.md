# Treinador Ruan IA

Assistente inteligente de apoio à gestão integrada de alunos, treinamento, financeiro e comunicação do Personal Trainer Ruan, com integração planejada ao MFIT por ferramentas MCP oficialmente disponíveis.

## Objetivos
- Consultar informações autorizadas de alunos.
- Apoiar elaboração, revisão e acompanhamento de treinos.
- Organizar musculação, funcional adulto, funcional Kids e consultoria online.
- Gerir receitas e despesas em financeiro próprio, com conciliação MFIT validada.
- Automatizar tarefas e mensagens WhatsApp previamente autorizadas.
- Identificar lacunas, inconsistências e sinais que mereçam atenção.

## Princípios
1. MFIT permanece como fonte oficial de seus próprios registros.
2. O financeiro próprio é a fonte de verdade dos lançamentos gerenciais.
3. Mensagens automáticas exigem consentimento ativo, finalidade e template autorizados.
4. Ações importantes exigem aprovação humana específica.
5. Diferenciar dados observados, relatos, inferências, recomendações e ações executadas.
6. Privacidade por padrão; dados de crianças recebem proteção reforçada.
7. A IA apoia o treinador; não diagnostica nem substitui avaliação profissional.

## Estado atual
Núcleo de domínio e casos de uso TypeScript em branch de fundação. Há políticas testáveis para financeiro, automação, autorização de mensagens e tarefas de acompanhamento, além de reconciliação segura de leituras MFIT divergentes e validação de proveniência. Backend, banco, autenticação, interface e integração MFIT ativa no produto permanecem pendentes.

## Documentação
- [Project Charter](docs/PROJECT_CHARTER.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Implementation Status](docs/IMPLEMENTATION_STATUS.md)
- [Roadmap](docs/ROADMAP.md)
- [Feature Dependency Matrix](docs/FEATURE_DEPENDENCY_MATRIX.md)
- [Persistence Contracts](docs/PERSISTENCE_CONTRACTS.md)
- [Training Load Analytics](docs/TRAINING_LOAD_ANALYTICS.md)
- [MFIT Training Presets](docs/MFIT_TRAINING_PRESETS.md)
- [MFIT Capability Audit](docs/MFIT_MCP_CAPABILITY_AUDIT.md)
- [Test Plan](docs/TEST_PLAN.md)
- [Security Policy](SECURITY.md)
- [Reference Library](docs/REFERENCE_LIBRARY.md)

## Desenvolvimento
Requer Node.js 22 ou superior. Instale dependências e execute `npm run typecheck` e `npm test`.

### Domínios implementados na branch
- Alunos, avaliações, planos e presets de treino.
- Análise descritiva de carga sessão-RPE.
- Aprovação humana, idempotência e auditoria.
- Financeiro em BRL com valores inteiros em centavos.
- Política de automação por risco.
- Autorização de mensagens por consentimento e templates.
- Tarefas de acompanhamento com isolamento por workspace e transições concorrentes.
- Reconciliação de projeções MFIT sem inferir ausência a partir de leituras incompletas.
