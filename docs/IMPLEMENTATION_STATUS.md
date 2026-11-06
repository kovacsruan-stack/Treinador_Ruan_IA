# Status de Implementação

Atualizado: 2026-11-06

## Implementado na branch de fundação
- Núcleo TypeScript estrito, erros tipados, proveniência e contratos de aplicação.
- Domínios de alunos, avaliações, treino, monitoramento, biblioteca técnica e carga sessão-RPE.
- Política single-owner e configuração validada de workspace.
- Aprovação vinculada ao fingerprint do preview, confirmação idempotente e reconciliação de resultados incertos.
- Auditoria append-only com metadados restritos.
- Financeiro próprio em BRL com centavos inteiros, validação de origem manual/MFIT, reversão lógica, isolamento por workspace e resumo de período.
- Casos de uso financeiros para registrar lançamentos e consultar resumo por período, desacoplados do banco por uma porta de persistência.
- Gestão de tarefas de acompanhamento: domínio, validação, prioridades, prazo, criação idempotente, listagem por workspace e transições para concluir/cancelar com controle otimista de concorrência.
- Política de automação por risco e autorização WhatsApp por consentimento, finalidade, template exato e limite diário.
- Comparação de avaliações compatíveis e análise descritiva de carga sessão-RPE no domínio.
- Reconciliação determinística de duas leituras MFIT de planos de treino: detecta divergência entre visões completas e não transforma leitura parcial/desconhecida em ausência confirmada.
- Testes unitários para igualdade, divergência, completude parcial/desconhecida, referências duplicadas e timestamps inválidos na reconciliação MFIT.
- Contratos documentados de persistência para financeiro e tarefas.
- Matriz de dependências, arquitetura lógica, riscos, controles e critérios de aceite para as 20 funcionalidades solicitadas.
- Roadmap reestruturado em fases: histórico, operação, inteligência técnica, financeiro/agenda, especialistas/orquestrador, WhatsApp/automações e produção.

## Ainda não implementado
- Banco/migrations e adaptadores concretos das portas financeira, tarefas e histórico (ainda não há persistência durável).
- Backend/API, autenticação real, sessões e interface.
- Adaptador de transporte MFIT no produto e validação automatizada de schemas exatos por ação.
- Persistência concreta da timeline de aluno e consolidação de eventos/snapshots.
- Repositório persistente de alertas, dashboard e resumo diário agendado.
- Biblioteca inteligente conectada a catálogo consultável e relatórios de evolução completos.
- Análise de inadimplência, previsão de faturamento, retenção por coorte e otimização de horários.
- Especialistas de IA, orquestrador e avaliação automatizada.
- Provedor oficial WhatsApp, gestão persistida de opt-in/opt-out, fila e envio real.
- Motor de automação persistente, scheduler, kill switch e observabilidade operacional.
- Revisão LGPD/threat model e testes de segurança de produção.

## Validação CI
- A CI anterior aprovou typecheck e testes em commit anterior; a alteração de reconciliação MFIT exige nova execução no HEAD atualizado.
- Não declarar merge, deploy ou prontidão de produção antes de validar o HEAD atual e os controles pendentes.

## Limites importantes
Os módulos adicionados são políticas e regras de domínio testáveis, não integrações ativas. Nenhuma mensagem foi enviada, nenhum lançamento financeiro real foi criado e nenhuma escrita foi realizada no MFIT. O WhatsApp automático só poderá ser ativado depois de implementar consentimento persistido, provedor oficial, templates, opt-out, limites, fila e trilha de auditoria.
