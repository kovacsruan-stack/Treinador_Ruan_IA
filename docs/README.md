# Documentação — Treinador Ruan IA

Índice da especificação do assistente de apoio à gestão de alunos e operações de treinamento, com integração planejada ao MFIT por ferramentas MCP. O repositório descreve uma fundação documental; não representa uma aplicação própria já implementada.

## Comece por aqui

| Objetivo | Documento |
|---|---|
| Entender propósito, limites e fases | [Project Charter](PROJECT_CHARTER.md) |
| Entender arquitetura proposta | [Arquitetura do sistema](SYSTEM_ARCHITECTURE.md) |
| Consultar estado das capacidades MFIT MCP | [Auditoria de capacidades](MFIT_MCP_CAPABILITY_AUDIT.md) |
| Revisar contratos de integração | [Contratos MFIT MCP](MFIT_MCP_CONTRACTS.md) |
| Entender regras do negócio | [Regras de negócio](BUSINESS_RULES.md) |
| Revisar segurança | [Threat model](THREAT_MODEL.md) · [Política de segurança](SECURITY_POLICY.md) |
| Consultar critérios de qualidade | [Quality gates](QUALITY_GATES.md) · [Plano de testes](TEST_PLAN.md) |
| Ver próximos passos | [Roadmap](ROADMAP.md) |

## Índice por assunto

### 1. Fundação e arquitetura
- [Project Charter](PROJECT_CHARTER.md)
- [Arquitetura do sistema](SYSTEM_ARCHITECTURE.md)
- [Contratos internos](INTERNAL_CONTRACTS.md)
- [Regras de negócio](BUSINESS_RULES.md)
- [Comportamento da IA](AI_BEHAVIOR.md)
- [Base de conhecimento de treinamento](TRAINING_KNOWLEDGE_BASE.md)

### 2. Integração MFIT MCP
- [Auditoria de capacidades MFIT MCP](MFIT_MCP_CAPABILITY_AUDIT.md)
- [Contratos MFIT MCP](MFIT_MCP_CONTRACTS.md)
- [Catálogo de operações MFIT](MFIT_OPERATION_CATALOG.md)
- [Matriz de validação de schema MFIT](MFIT_SCHEMA_VALIDATION_MATRIX.md)

### 3. Segurança, confiabilidade e erros
- [Threat model](THREAT_MODEL.md)
- [Política de segurança](SECURITY_POLICY.md)
- [Tratamento de erros](ERROR_HANDLING.md)
- [Quality gates](QUALITY_GATES.md)

### 4. Testes, evolução e decisões
- [Plano de testes](TEST_PLAN.md)
- [Roadmap](ROADMAP.md)
- [ADR-0001 — propriedade híbrida dos dados](DECISIONS/ADR-0001-hybrid-data-ownership.md)
- [ADR-0002 — escritas aprovadas por humanos](DECISIONS/ADR-0002-human-approved-writes.md)
- [ADR-0003 — evitar escolha prematura de stack](DECISIONS/ADR-0003-no-premature-stack.md)

### 5. Contribuição e fixtures
- [Guia de contribuição](../CONTRIBUTING.md)
- [Fixtures sintéticas](fixtures/README.md)
- [Proposta sintética de operação](fixtures/operation-proposal.synthetic.json)
- [Resumo sintético de aluno](fixtures/student-summary.synthetic.json)

## Princípios operacionais

- MFIT permanece como fonte oficial de seus próprios registros.
- Leitura e validação precedem qualquer proposta de alteração.
- Escritas exigem aprovação específica e explícita do treinador.
- Dados observados, relatos, inferências, recomendações e ações executadas devem ser diferenciados.
- A IA não diagnostica, não prescreve autonomamente e não substitui avaliação profissional.
- Ferramentas devem operar com escopo mínimo e trilha de auditoria.

## Status e interpretação

O README principal registra fase de fundação/especificação e informa que a aplicação própria ainda não foi implementada. A identificação ou auditoria de ferramentas MCP não comprova uma integração automatizada completa, nem autoriza operações de escrita.

## Privacidade e manutenção

1. Mantenha o repositório privado enquanto documentos, exemplos ou fixtures puderem conter informações operacionais de alunos.
2. Use apenas dados sintéticos nas fixtures e valide a sanitização antes de publicar.
3. Nunca versionar credenciais, tokens, dados reais de alunos ou exportações do MFIT.
4. Atualize este índice ao adicionar documentos ou ADRs.
5. Mantenha Vibecoding transparente; decisões, revisão, testes e responsabilidade permanecem humanas.

## Instruções para agentes e colaboradores

Antes de alterar código, documentação ou infraestrutura, leia as [instruções do repositório](../AGENTS.md). Elas definem comandos de referência, limites de segurança, regras para arquivos gerados, critérios de validação e cuidados para mudanças estruturais.
- [Mapa da estrutura do repositório](REPOSITORY_MAP.md) — diretórios, responsabilidades e cuidados de manutenção.


## Arquivos da raiz

- [Catálogo dos arquivos da raiz](ROOT_FILE_CATALOG.md) — finalidade dos arquivos de contribuição, configuração e segurança.
