# Status de Implementação

Atualizado: 2026-11-06

## Implementado na branch de fundação
- Núcleo TypeScript estrito, erros tipados, proveniência e contratos de aplicação.
- Domínios de alunos, avaliações, treino, monitoramento, biblioteca técnica e carga sessão-RPE.
- Política single-owner e configuração validada de workspace.
- Aprovação vinculada ao fingerprint do preview, confirmação idempotente e reconciliação de resultados incertos.
- Auditoria append-only com metadados restritos.
- Financeiro próprio em BRL com centavos inteiros, validação de origem manual/MFIT, reversão lógica, isolamento por workspace e resumo de período.
- Política de automação por ação/risco: tarefas internas de baixo risco podem ser pré-autorizadas; alterações MFIT, publicação de treinos, lançamentos financeiros, estornos e risco alto exigem aprovação.
- Autorização WhatsApp baseada em consentimento ativo, finalidade compatível, template allowlist, conteúdo exato e limite diário. Identificadores de template duplicados falham de forma segura.
- Casos de uso financeiros para registrar lançamentos e consultar resumo por período, com validação dos registros retornados e intervalo de datas inclusivo, desacoplados do banco por uma porta de persistência.
- Gestão de tarefas de acompanhamento: domínio, criação idempotente, listagem por workspace e transições concorrentes seguras para concluir/cancelar.
- Testes unitários para domínios e casos de uso já implementados.
- Correção de caracteres de escape inválidos identificados pelo compilador TypeScript em arquivos de exportação, contratos e testes.

## Ainda não implementado
- Banco/migrations e adaptadores concretos das portas financeira e de tarefas (ainda não há persistência durável).
- Backend/API, autenticação real, sessões e interface.
- Adaptador MFIT e validação de schemas exatos por ação.
- Reconciliação real de lançamentos financeiros MFIT.
- Provedor oficial WhatsApp, gestão persistida de opt-in/opt-out, fila e envio real.
- Motor de automação persistente, scheduler, kill switch e observabilidade.
- Orquestração de IA e dashboard operacional.
- Revisão LGPD/threat model e testes de segurança de produção.

## Validação contínua
- A execução de CI do PR no commit `97e4013` encontrou erro de sintaxe em `create-follow-up-task.test.ts` causado por um escape literal de nova linha.
- O arquivo foi corrigido no commit `963eb6d`. A execução de CI para esse commit ainda não foi observada; portanto, typecheck e suíte completa permanecem pendentes de confirmação.
- Não declarar testes aprovados até uma execução concluída no HEAD atual.

## Limites importantes
Os módulos adicionados são políticas e regras de domínio testáveis, não integrações ativas. Nenhuma mensagem foi enviada, nenhum lançamento financeiro foi gravado e nenhuma escrita foi realizada no MFIT. O WhatsApp automático só poderá ser ativado depois de implementar consentimento persistido, provedor oficial, templates, opt-out, limites, fila e trilha de auditoria.
