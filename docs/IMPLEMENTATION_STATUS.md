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
- Autorização de mensagens WhatsApp baseada em consentimento ativo, finalidade compatível, template allowlist e limite diário.
- Casos de uso financeiros para registrar lançamentos e consultar resumo por período, com validação dos registros retornados e intervalo de datas inclusivo, desacoplados do banco por uma porta de persistência.
- Gestão básica de tarefas de acompanhamento: domínio, validação de estado, criação idempotente e listagem de tarefas abertas por workspace.
- Testes unitários para os domínios financeiros, automação e autorização WhatsApp, além dos casos de uso financeiros e ciclo de vida das tarefas.

## Ainda não implementado
- Banco/migrations e adaptadores concretos das portas financeira e de tarefas (ainda não há persistência durável).
- Backend/API, autenticação real, sessões e interface.
- Adaptador MFIT e validação de schemas exatos por ação.
- Reconciliação real de lançamentos financeiros MFIT.
- Provedor oficial WhatsApp, gestão persistida de opt-in/opt-out, fila e envio real.
- Motor de automação persistente, scheduler, kill switch e observabilidade.
- Orquestração de IA e dashboard operacional.
- Revisão LGPD/threat model e testes de segurança de produção.

## Limites importantes
Os módulos adicionados são políticas e regras de domínio testáveis, não integrações ativas. Nenhuma mensagem foi enviada, nenhum lançamento financeiro foi gravado e nenhuma escrita foi realizada no MFIT. O WhatsApp automático só poderá ser ativado depois de implementar consentimento persistido, provedor oficial, templates, opt-out, limites e trilha de auditoria.

A CI anteriormente validada no commit 9df18fe executou typecheck estrito e 82 testes com sucesso. Os novos módulos e casos de uso ainda precisam de execução de CI no HEAD atualizado.
