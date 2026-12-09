# Documentation — Treinador Ruan AI

Index for the specification of an assistant supporting student management and training operations, with a planned MFIT integration through MCP tools. This repository describes a documentation foundation; it is not evidence that a custom application has already been implemented.

## Start here

| Goal | Document |
|---|---|
| Understand purpose, boundaries, and phases | [Project Charter](PROJECT_CHARTER.md) |
| Understand proposed architecture | [System architecture](SYSTEM_ARCHITECTURE.md) |
| Review MFIT MCP capability status | [Capability audit](MFIT_MCP_CAPABILITY_AUDIT.md) |
| Review integration contracts | [MFIT MCP contracts](MFIT_MCP_CONTRACTS.md) |
| Understand business rules | [Business rules](BUSINESS_RULES.md) |
| Review security | [Threat model](THREAT_MODEL.md) · [Security policy](SECURITY_POLICY.md) |
| Review quality criteria | [Quality gates](QUALITY_GATES.md) · [Test plan](TEST_PLAN.md) |
| Review next steps | [Roadmap](ROADMAP.md) |

## Topic index

### 1. Foundation and architecture
- [Project Charter](PROJECT_CHARTER.md)
- [System architecture](SYSTEM_ARCHITECTURE.md)
- [Internal contracts](INTERNAL_CONTRACTS.md)
- [Business rules](BUSINESS_RULES.md)
- [AI behavior](AI_BEHAVIOR.md)
- [Training knowledge base](TRAINING_KNOWLEDGE_BASE.md)

### 2. MFIT MCP integration
- [MFIT MCP capability audit](MFIT_MCP_CAPABILITY_AUDIT.md)
- [MFIT MCP contracts](MFIT_MCP_CONTRACTS.md)
- [MFIT operation catalog](MFIT_OPERATION_CATALOG.md)
- [MFIT schema validation matrix](MFIT_SCHEMA_VALIDATION_MATRIX.md)

### 3. Security, reliability, and errors
- [Threat model](THREAT_MODEL.md)
- [Security policy](SECURITY_POLICY.md)
- [Error handling](ERROR_HANDLING.md)
- [Quality gates](QUALITY_GATES.md)

### 4. Testing, evolution, and decisions
- [Test plan](TEST_PLAN.md)
- [Roadmap](ROADMAP.md)
- [ADR-0001 — hybrid data ownership](DECISIONS/ADR-0001-hybrid-data-ownership.md)
- [ADR-0002 — human-approved writes](DECISIONS/ADR-0002-human-approved-writes.md)
- [ADR-0003 — no premature stack selection](DECISIONS/ADR-0003-no-premature-stack.md)

### 5. Contribution and fixtures
- [Contribution guide](../CONTRIBUTING.md)
- [Synthetic fixtures](fixtures/README.md)
- [Synthetic operation proposal](fixtures/operation-proposal.synthetic.json)
- [Synthetic student summary](fixtures/student-summary.synthetic.json)

## Operational principles

- MFIT remains the source of truth for its own records.
- Read and validate before proposing changes.
- Writes require specific and explicit trainer approval.
- Distinguish observed data, reports, inferences, recommendations, and executed actions.
- AI does not diagnose, prescribe autonomously, or replace professional assessment.
- Tools must use least privilege and maintain an audit trail.

## Status and interpretation

The main README describes a foundation/specification phase and states that the custom application has not yet been implemented. Identifying or auditing MCP tools does not prove a complete automated integration or authorize write operations.

## Privacy and maintenance

1. Keep the repository private while documents, examples, or fixtures may contain operational student information.
2. Use synthetic data only in fixtures and verify sanitization before publication.
3. Never commit credentials, tokens, real student data, or MFIT exports.
4. Update this index when documents or ADRs are added.
5. Keep Vibecoding transparent; decisions, review, testing, and accountability remain human responsibilities.

## Contributor and agent instructions

Read the repository-specific [AGENTS.md](../AGENTS.md) before changing code, documentation, or infrastructure. It defines project scope, validation commands, security boundaries, generated-file policy, and safe structural-change criteria.


## Root file catalog

- [Root file catalog](ROOT_FILE_CATALOG.md) — purpose of repository root configuration, contribution, and security files.
