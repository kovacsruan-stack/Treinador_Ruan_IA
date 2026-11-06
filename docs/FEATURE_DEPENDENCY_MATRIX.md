# Matriz de Dependências das Funcionalidades

**Estado:** arquitetura aprovada para implementação incremental.  
**Escopo inicial:** um proprietário, um workspace e uma conta MFIT.  
**Regra:** funcionalidade marcada como planejada não é considerada disponível até existir persistência, caso de uso, interface, observabilidade e testes de aceite.

## 1. Ordem de construção recomendada

| Ordem | Capacidade | Depende de | Entrega verificável |
|---|---|---|---|
| 0 | Fundação de dados e segurança | Identidade do proprietário, workspace, proveniência, auditoria, contratos de persistência | Dados isolados, rastreáveis, com origem e política de acesso |
| 1 | Histórico individual dos alunos | Leitura MFIT validada, eventos internos, armazenamento complementar, timeline | Linha do tempo unificada com fonte, data, completude e correções |
| 2 | Central de tarefas e pendências | Repositório transacional de tarefas, eventos, estados e idempotência | Fila ordenada por prazo/prioridade, atribuição ao proprietário e histórico |
| 3 | Alertas de frequência e avaliação | Histórico, sessões planejadas/concluídas, calendário e última avaliação | Alertas explicáveis com janela, limiar, fonte e opção de dispensar |
| 4 | Dashboard inteligente | Histórico, tarefas, alertas, consultas agregadas e frescor dos dados | Painel operacional com filtros e indicação de dados ausentes/desatualizados |
| 5 | Resumo diário automático | Dashboard, tarefas, alertas, agendamento e preferências | Relatório diário idempotente, com links para registros e sem disparo externo inicial |
| 6 | Comparação de avaliações | Avaliações comparáveis, protocolo, unidade, data e proveniência | Comparação somente entre medidas compatíveis; exclusões explicitadas |
| 7 | Progressão de cargas | Treino planejado e realizado, histórico de carga, esforço e revisão de segurança | Tendências descritivas e sugestões submetidas à revisão do treinador |
| 8 | Análise técnica dos treinos | Biblioteca, planos, exercícios, séries, repetições, objetivo e público | Auditoria técnica explicável, com critérios versionados |
| 9 | Biblioteca inteligente de exercícios | Catálogo normalizado, tags, equipamentos, contraindicações/limites e revisão | Busca e alternativas por equipamento/objetivo, sem equivalência clínica automática |
| 10 | Relatórios de evolução | Histórico, comparações, adesão e indicadores com definições | Relatórios por aluno/período, com limitações e origem |
| 11 | Financeiro integrado | Livro financeiro persistente, categorias, referências MFIT e conciliação | Receitas/despesas, contas, extrato e conciliação sem duplicidade |
| 12 | Análise de inadimplência | Financeiro, vencimentos, pagamentos, regras de cobrança e contestação | Visão de títulos vencidos, dias em atraso e exceções revisáveis |
| 13 | Previsão de faturamento | Histórico financeiro suficiente, recorrência, sazonalidade e cancelamentos | Cenários conservador/base/otimista, premissas e intervalo de confiança |
| 14 | Retenção e cancelamentos | Histórico de contratos/status, eventos de relacionamento e motivos informados | Coortes e taxas descritivas; sinais de risco nunca tratados como fato |
| 15 | Otimização de horários | Grade, capacidade, modalidade, disponibilidade declarada e demanda | Sugestões de alocação com restrições e confirmação manual |
| 16 | Especialistas independentes | Contratos de ferramentas, contexto mínimo, limites e avaliação | Especialistas de treino, aluno, financeiro, agenda e comunicação sem permissões próprias |
| 17 | Orquestrador central | Especialistas, roteador, política de risco, contexto, orçamento e tracing | Planeja/delega/valida; nenhuma ferramenta privilegiada fora dos casos de uso |
| 18 | WhatsApp autorizado | Provedor oficial, consentimento persistido, templates aprovados, opt-out, fila e limites | Envio somente dentro do escopo permitido, com prova e reconciliação |
| 19 | Automações recorrentes | Scheduler durável, tarefas, regras versionadas, idempotência e kill switch | Execuções recuperáveis, pausáveis e auditáveis |
| 20 | Monitoramento e auditoria | Eventos estruturados, métricas, logs minimizados, alertas e retenção | Visibilidade de falhas, latência, ações, aprovações e trilhas de auditoria |

## 2. Dependências transversais obrigatórias

- **Identidade e isolamento:** workspace vem da sessão do servidor; nunca confiar no workspace enviado pelo cliente.
- **Proveniência:** todo fato deve indicar origem, horário observado, nível de confiança e completude.
- **Frescor:** cada integração registra quando consultou a fonte e se a consulta foi completa, parcial ou falhou.
- **Eventos:** eventos de negócio são imutáveis; correções são novos eventos ou versões, não sobrescritas silenciosas.
- **Idempotência:** jobs, importações, notificações e comandos externos possuem chave idempotente persistida.
- **Auditoria:** proposta, aprovação, execução, resultado e reconciliação compartilham correlation ID.
- **Segurança:** segredos ficam no servidor; RBAC complexo não é necessário na v1, mas o proprietário é validado em toda operação.
- **LGPD:** minimização, finalidade, retenção, exportação/exclusão e proteção reforçada de dados de crianças.
- **IA:** saídas estruturadas e validadas; o modelo não define autorização, saldo financeiro, status oficial nem resultado de ação externa.

## 3. Arquitetura de referência

```text
Interface Web
  └─ API autenticada (owner/workspace)
      ├─ Casos de uso e políticas determinísticas
      │   ├─ Histórico / tarefas / alertas
      │   ├─ Treino / avaliação / biblioteca
      │   ├─ Financeiro / retenção / agenda
      │   └─ Aprovação / automação / auditoria
      ├─ Orquestrador de IA
      │   ├─ Especialista de alunos
      │   ├─ Especialista de treinamento
      │   ├─ Especialista financeiro
      │   ├─ Especialista de agenda
      │   └─ Especialista de comunicação
      ├─ Adaptadores
      │   ├─ MFIT MCP (capacidades oficiais comprovadas)
      │   └─ WhatsApp Business/API oficial
      └─ Persistência transacional
          ├─ eventos e snapshots
          ├─ tarefas e alertas
          ├─ financeiro e conciliação
          ├─ consentimentos / aprovações
          └─ jobs / idempotência / auditoria
```

Especialistas são módulos lógicos com contratos e ferramentas limitadas, não processos autônomos com credenciais ou autoridade para executar operações externas. O orquestrador seleciona especialista, fornece contexto mínimo, valida a resposta e encaminha ações ao caso de uso apropriado.

## 4. Riscos e controles

| Risco | Consequência | Controle |
|---|---|---|
| Dados MFIT incompletos ou paginação ignorada | Alertas e relatórios incorretos | Estado de completude, cursor/paginação validada e aviso de cobertura |
| Ausência de registro interpretada como falta | Falso alerta de ausência/risco de evasão | Usar "sem registro encontrado"; não inferir ausência real |
| Comparação de avaliações incompatíveis | Evolução enganosa | Mesma pessoa, protocolo/tipo e unidade; excluir métricas incompatíveis |
| Progressão automática indevida | Sobrecarga ou agravamento de sintomas | Apenas sugestão descritiva; bloqueio por sinal de segurança e aprovação humana |
| Previsão financeira com pouco histórico | Decisão comercial ruim | Exibir premissas, intervalo, tamanho da amostra e fallback sem previsão |
| Score opaco de churn | Rotulagem injusta de aluno | Sinais explicáveis, sem decisão automática, revisão e possibilidade de correção |
| Duplicidade de cobrança/importação | Saldo incorreto | Chave externa única, transação e reconciliação |
| WhatsApp sem consentimento válido | Violação de privacidade e reputação | Consentimento por finalidade, opt-out imediato, template, quota e kill switch |
| Agente com autonomia excessiva | Ação externa não autorizada | Especialistas sem credenciais; política determinística e aprovação no backend |
| Dados de crianças expostos | Dano e risco LGPD | Minimização, separação lógica, retenção curta e revisão específica |
| Scheduler duplicar tarefas/mensagens | Spam ou duplicidade financeira | Outbox transacional, idempotência, leases e deduplicação |
| Dependência de fornecedor/modelo | Indisponibilidade e custo | Portas, adaptadores, timeout, circuit breaker e fallback determinístico |

## 5. Critérios de aceite por funcionalidade

Nenhuma funcionalidade passa a "concluída" apenas por existir um tipo TypeScript ou uma tela. Exigir:
1. Regra de domínio e contrato de aplicação.
2. Persistência e migração quando houver estado.
3. Autorização e isolamento no servidor.
4. Testes unitários, integração e concorrência conforme risco.
5. UI com estado vazio, erro, carregamento e dados desatualizados.
6. Auditoria/proveniência quando produzir recomendação ou efeito.
7. Métricas e alertas operacionais para jobs e integrações.
8. Documentação e evidência de validação no commit correspondente.

## 6. Limites da primeira versão

- Um proprietário, um workspace e uma conta MFIT.
- Sem agentes com credenciais independentes.
- Sem envio WhatsApp até validar provedor, consentimento persistido e fluxo de opt-out.
- Sem alteração de treino, MFIT ou financeiro sem aprovação explícita.
- Sem previsão de churn/faturamento quando não houver amostra suficiente.
- Sem diagnóstico, prescrição clínica ou decisão automática de retorno ao exercício.
