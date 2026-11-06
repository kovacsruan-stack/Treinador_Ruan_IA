# Contratos de Persistência

Este documento define os requisitos mínimos dos adaptadores de banco. As portas TypeScript não equivalem a persistência implementada. Nenhum banco ou provedor foi escolhido nesta etapa.

## Regras comuns

- Toda consulta recebe o `workspaceId` derivado da sessão autenticada no backend; nunca confiar no valor enviado pelo navegador.
- Persistir timestamps em UTC, com formato ISO-8601 explícito. A camada de domínio rejeita timestamps sem timezone e datas impossíveis.
- Usar transações para operações que alterem mais de um registro relacionado.
- Aplicar limites de tamanho e validação novamente no adaptador, mesmo que o caso de uso já valide.
- Não registrar conteúdo sensível, dados de saúde, tokens ou dados identificáveis de crianças em logs.
- Usar parâmetros vinculados/queries preparadas; nunca interpolar entrada em SQL.
- Retornar cópias imutáveis ou objetos desserializados, sem expor referências mutáveis do ORM.

## Financeiro

### Restrições obrigatórias

- Chave primária única para `id`.
- Índice/constraint único para `(workspace_id, source, external_reference)` quando `external_reference` estiver presente.
- `amount_cents` inteiro positivo, com limite compatível com inteiro seguro da aplicação.
- `currency = 'BRL'` na versão atual.
- `kind`, `source` e `status` restritos aos valores do domínio.
- `workspace_id` obrigatório em todas as linhas e filtros.
- Lançamentos postados não são apagados para corrigir histórico; usar reversão auditável.

### Atomicidade de importação

A verificação prévia por referência externa é apenas uma otimização. A unicidade precisa ser garantida no banco. Se duas importações concorrentes disputarem a mesma chave, o adaptador deve recuperar o lançamento já persistido e compará-lo com o payload. Payload idêntico é retry idempotente; payload divergente resulta em conflito, nunca em sobrescrita.

### Consultas

- Filtrar por workspace e intervalo de ocorrência no banco.
- Usar intervalo inclusivo coerente com o caso de uso, com limites UTC normalizados.
- Ordenar de forma determinística por `occurred_at` e `id` quando houver paginação.
- Evitar carregar todo o histórico financeiro para calcular um período curto.

## Tarefas de acompanhamento

### Restrições obrigatórias

- Chave primária única para `id`.
- Constraint única para `(workspace_id, idempotency_key)`.
- Índices para `(workspace_id, status, due_at)` e para busca por `(workspace_id, id)`.
- `priority`, `status` e `source` restritos aos valores do domínio.
- `completed_at` preenchido somente quando `status = 'completed'`.

### Transições concorrentes

Concluir/cancelar deve ser um update condicional atômico equivalente a:

```sql
UPDATE follow_up_tasks
SET status = :next_status, completed_at = :completed_at
WHERE workspace_id = :workspace_id
  AND id = :task_id
  AND status = 'open';
```

O adaptador retorna sucesso somente quando exatamente uma linha for alterada. Zero linhas significa conflito ou registro ausente; o caso de uso já trata o registro ausente antes da tentativa e deve reportar conflito se a condição falhar.

### Listagem

- Filtrar no banco por `workspace_id` e `status = 'open'`.
- Aplicar `due_before` no banco, não depois de carregar todas as tarefas.
- Ordenar por `due_at ASC, id ASC`.
- Aplicar paginação com limite máximo definido pela API.

## Auditoria, aprovações e consentimentos

Antes de habilitar qualquer escrita externa, implementar persistência append-only para auditoria, registro de aprovações vinculadas a fingerprint, idempotência de comandos e evidência de consentimento. A revogação de consentimento precisa prevalecer imediatamente sobre jobs ainda não enviados.

## Critérios de aceite do adaptador

1. Testes de integração contra o banco real em ambiente de teste.
2. Testes concorrentes de duas importações com a mesma chave.
3. Testes concorrentes de duas transições da mesma tarefa.
4. Testes de isolamento entre workspaces.
5. Testes de rollback quando qualquer etapa transacional falhar.
6. Testes de migração a partir de banco vazio e de versão anterior.
7. Verificação de índices/constraints via catálogo do banco.
8. Backup e restauração testados antes de dados reais.

## Status

Pendente. Este contrato orienta implementação futura; não declara adaptador, migração ou banco existentes.
