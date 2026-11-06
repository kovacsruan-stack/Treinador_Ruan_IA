# Treinador Ruan IA

Assistente inteligente de apoio à gestão de alunos, treinamento e operação do Personal Trainer Ruan, com integração ao MFIT Personal por meio das ferramentas MCP oficialmente disponíveis.

## Objetivos
- Consultar informações de alunos autorizados.
- Apoiar elaboração, revisão e acompanhamento de treinamentos.
- Organizar musculação, funcional adulto, funcional Kids e consultoria online.
- Identificar lacunas, inconsistências e sinais que mereçam atenção.
- Apoiar comunicação e gestão sem substituir o julgamento profissional.

## Biblioteca técnica
O catálogo inicial de livros, diretrizes e artigos científicos está em `docs/REFERENCE_LIBRARY.md`. O repositório armazena referências e sínteses originais, não cópias não autorizadas de livros. Conteúdo só será ativado para recomendações após revisão humana e registro de fonte. A IA apoia educação geral em nutrição, mas não substitui nutricionista nem gera dietas individualizadas/terapêuticas.

## Princípios
1. MFIT permanece como fonte oficial de seus próprios registros.
2. Leitura e validação precedem qualquer proposta de alteração.
3. Nenhuma escrita é confirmada sem aprovação específica do treinador.
4. Diferenciar dados observados, relatos, inferências, recomendações e ações executadas.
5. Privacidade por padrão e minimização de dados.
6. A IA apoia o treinador; não diagnostica nem substitui avaliação profissional.

## Estado atual
- Documentação inicial criada.
- Integração MFIT MCP identificada e submetida a auditoria funcional.
- Primeiro teste de leitura executado com autorização específica; nenhuma alteração realizada.
- Núcleo de domínio e casos de uso TypeScript implementados em branch de fundação; backend, persistência, autenticação e interface ainda pendentes.

## Documentação
- [Project Charter](docs/PROJECT_CHARTER.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [MFIT MCP Capability Audit](docs/MFIT_MCP_CAPABILITY_AUDIT.md)
- [MFIT MCP Contracts](docs/MFIT_MCP_CONTRACTS.md)
- [MFIT Operation Catalog](docs/MFIT_OPERATION_CATALOG.md)
- [Error Handling](docs/ERROR_HANDLING.md)
- [Threat Model](docs/THREAT_MODEL.md)
- [Quality Gates](docs/QUALITY_GATES.md)
- [Internal Contracts](docs/INTERNAL_CONTRACTS.md)
- [Schema Validation Matrix](docs/MFIT_SCHEMA_VALIDATION_MATRIX.md)
- [Contributing](CONTRIBUTING.md)
- [Architecture Decisions](docs/DECISIONS/)
- [MFIT Schema Validation Matrix](docs/MFIT_SCHEMA_VALIDATION_MATRIX.md)
- [Internal Contracts](docs/INTERNAL_CONTRACTS.md)
- [Business Rules](docs/BUSINESS_RULES.md)
- [AI Behavior](docs/AI_BEHAVIOR.md)
- [Security Policy](docs/SECURITY_POLICY.md)
- [Training Knowledge Base](docs/TRAINING_KNOWLEDGE_BASE.md)
- [Training Programming Framework](docs/TRAINING_PROGRAMMING_FRAMEWORK.md)
- [Expanded Reference Library](docs/REFERENCE_LIBRARY_EXPANSION.md)
- [Assessment and Client Monitoring Framework](docs/ASSESSMENT_AND_CLIENT_MONITORING_FRAMEWORK.md)
- [MFIT Training Presets and Intensifiers](docs/MFIT_TRAINING_PRESETS.md)
- [Training Load Analytics](docs/TRAINING_LOAD_ANALYTICS.md)
- [Curated Reference Library: strength training, periodization, functional training, sports nutrition and online coaching](docs/REFERENCE_LIBRARY.md)
- [Test Plan](docs/TEST_PLAN.md)
- [Roadmap](docs/ROADMAP.md)

**Fase:** núcleo de domínio e aplicação inicial. **Versão:** 0.2.0-dev. Backend, persistência, autenticação, interface e integração MFIT de escrita permanecem pendentes.


## Implementação
- [Implementation Status](docs/IMPLEMENTATION_STATUS.md)
- Código-fonte em `src/` (TypeScript estrito)
- CI: typecheck e testes automatizados em `.github/workflows/ci.yml`

Para desenvolvimento local: `npm install`, `npm run typecheck` e `npm test`.

### Domínios implementados na branch de fundação
- Comparação descritiva de avaliações compatíveis.
- Completude do perfil do aluno com estados explícitos.
- Validação de prescrições e planos de treino.
- Resumo de séries prescritas por exercício e dia da semana.
- Fluxo de aprovação humana com reconciliação de resultados incertos.
- Preparação segura de presets para revisão do treinador, sem escrita automática no MFIT.
- Análise semanal descritiva de carga sessão-RPE, monotonia e strain.
