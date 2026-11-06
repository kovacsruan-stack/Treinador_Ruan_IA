# Status de Implementação

Atualizado: 2026-11-06

## Implementado na branch de fundação
- Núcleo TypeScript estrito, erros tipados, proveniência e contratos de aplicação.
- Domínios de alunos, avaliações, treino, monitoramento, biblioteca técnica e carga sessão-RPE.
- Política single-owner e configuração validada de workspace.
- Aprovação vinculada ao fingerprint do preview, confirmação idempotente e reconciliação de resultados incertos.
- Auditoria append-only com metadados restritos.
- Financeiro próprio em BRL com centavos inteiros, validação de origem manual/MFIT, reversão lógica, isolamento por workspace e resumo de período.
- Agregação financeira revalida cada lançamento recebido, rejeita IDs duplicados e protege a precisão de valores agregados, inclusive saldo líquido.
- Datas financeiras e de tarefas exigem timestamps UTC ISO-8601 explícitos; datas impossíveis, horários sem timezone e referências externas vazias são rejeitados.
- Consulta financeira valida datas de calendário, normaliza limites UTC e verifica se os registros retornados pertencem ao período solicitado.
- Política de automação por ação/risco: tarefas internas de baixo risco podem ser pré-autorizadas; alterações MFIT, publicação de treinos, lançamentos financeiros, estornos e risco alto exigem aprovação. Propostas exigem timestamp UTC canônico.
- Autorização WhatsApp baseada em consentimento ativo, finalidade compatível, template allowlist, conteúdo exato e limite diário. Identificadores de template duplicados falham de forma segura; consentimentos e revogações exigem timestamps UTC canônicos.
- Casos de uso financeiros para registrar lançamentos e consultar resumo por período, desacoplados do banco por uma porta de persistência.
- Gestão de tarefas de acompanhamento: domínio, criação idempotente, listagem por workspace, rejeição de IDs duplicados e transições concorrentes seguras para concluir/cancelar.
- Contratos documentados para futuras implementações de persistência financeira e tarefas, incluindo constraints, índices, atomicidade e testes concorrentes.
- Política de segurança e checklist de prontidão para produção em SECURITY.md.
- Testes unitários para domínios e casos de uso já implementados.
- Política single-owner agora vincula explicitamente o ator e o workspace configurados, negando acesso quando qualquer um diverge.
- Auditoria e aprovações exigem timestamps UTC canônicos, rejeitando offsets, timezone ausente e datas impossíveis.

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
- A execução de CI do PR no commit 97e4013 encontrou erro de sintaxe em create-follow-up-task.test.ts causado por um escape literal de nova linha.
- O arquivo foi corrigido no commit 963eb6d.
- Foram adicionados testes para registros financeiros inválidos, overflow, datas de calendário impossíveis, timestamps sem timezone, templates WhatsApp ambíguos e tarefas duplicadas.
- A CI não foi confirmada como concluída no HEAD atual. Typecheck e suíte completa permanecem pendentes de confirmação; não declarar testes aprovados até uma execução concluída no HEAD.

## Limites importantes
Os módulos adicionados são políticas e regras de domínio testáveis, não integrações ativas. Nenhuma mensagem foi enviada, nenhum lançamento financeiro foi gravado e nenhuma escrita foi realizada no MFIT. O WhatsApp automático só poderá ser ativado depois de implementar consentimento persistido, provedor oficial, templates, opt-out, limites, fila e trilha de auditoria.
