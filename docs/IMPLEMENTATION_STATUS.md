# Status de Implementação

Atualizado: 2026-11-06

## Implementado na branch de fundação
- Configuração TypeScript estrita e workflow CI.
- Erros de domínio tipados e proveniência de dados.
- Snapshot de atividade que preserva desconhecido em vez de converter ausência em zero.
- Casos de uso tenant/workspace-scoped para leitura e análises.
- Política de preview e aprovação vinculada ao fingerprint exato.
- Confirmação com chave idempotente e reconciliação após resposta incerta.
- Máquina de estados para propostas.
- Validação de prescrição e gates de segurança para Kids e relatos de dor/restrição.
- Comparação de avaliações somente do mesmo aluno e tipo.
- Cálculo de completude de perfil.
- Validação de plano de treino e resumo de séries prescritas.
- Evento de auditoria append-only com validação de metadados.
- Caso de uso de auditoria com validação de workspace e fronteira transacional.
- Registro de capacidades de provedor e bloqueio fail-closed para operações não verificadas.
- Política de autorização single-owner: somente o identificador de proprietário configurado pode exercer permissões conhecidas.
- Configuração validada da instalação individual: ambiente, OWNER_ACTOR_ID, WORKSPACE_ID e TTL de sessão com limites seguros; sem armazenar segredos nessa configuração.
- Testes da política single-owner, auditoria, domínio e casos de uso.
- CI anterior validou typecheck e 43 testes antes das últimas alterações; alterações single-owner e configuração aguardam nova execução.

## Decisão de escopo v1
- Um único usuário: proprietário.
- Uma instalação/workspace.
- Uma conta MFIT.
- Sem papéis delegados, convites, equipe ou billing SaaS.
- A identidade do proprietário deverá vir de autenticação validada no backend; a política de domínio isoladamente não autentica sessões.

## Ainda não implementado
- Autenticação real, sessão e armazenamento seguro de credenciais.
- Banco de dados, migrations e adapters concretos.
- Adaptador MFIT; schemas exatos por ação ainda precisam ser validados.
- API/backend HTTP e interface web.
- Orquestração real de IA.
- Agendamento, observabilidade operacional e deploy.
- Revisão LGPD, threat model e testes de segurança de produção.

Não substituir contratos MFIT desconhecidos por DTOs inventados. Não executar escritas reais sem preview e aprovação explícita.
