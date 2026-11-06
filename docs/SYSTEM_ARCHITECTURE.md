# Arquitetura do Sistema — Treinador Ruan IA

## Decisão de produto v1
Aplicação de uso pessoal: um único operador humano, uma instalação/workspace e uma conta MFIT. Sem cadastro de usuários, convites, equipes, papéis delegados ou billing SaaS nesta fase.

## Visão lógica
Proprietário → Interface Web responsiva → API/backend privado → Casos de uso e domínio → Orquestrador de IA → Especialistas lógicos → Adaptadores oficiais (MFIT MCP e provedor WhatsApp).
O backend utiliza banco transacional complementar para histórico auxiliar, eventos, tarefas, financeiro, consentimentos, propostas, aprovações, idempotência, jobs e auditoria.

## Camadas e limites de responsabilidade
### Interface
Dashboard, histórico individual, tarefas, alertas, relatórios, agenda e financeiro. Exibe origem, período, completude, frescor e limitações. Não guarda segredos nem decide autorização.
### API e identidade
Autentica o proprietário, deriva workspace da sessão, valida payloads e aplica rate limit. Toda consulta e comando é escopado no servidor. O navegador nunca é autoridade para workspace ou permissões.
### Aplicação e domínio determinístico
Casos de uso coordenam consultas, transações, políticas de aprovação, tarefas, reconciliação, relatórios e automações. Regras críticas não são delegadas ao modelo de IA.
### Orquestrador de IA
Interpreta intenção, seleciona especialista, monta contexto mínimo, valida resposta estruturada, controla orçamento/timeout e encaminha ações para casos de uso. Não possui bypass para MFIT, financeiro ou WhatsApp.
### Especialistas lógicos
- **Alunos:** histórico, tarefas, relacionamento e alertas de acompanhamento.
- **Treinamento:** revisão de planos, carga, avaliações, biblioteca e evolução.
- **Financeiro:** lançamentos, conciliação, inadimplência e projeções.
- **Agenda:** capacidade, horários, ocupação e alternativas.
- **Comunicação:** resumo, rascunhos e mensagens autorizadas.

Especialistas são módulos com contratos versionados e ferramentas permitidas. Não são agentes com credenciais externas próprias, bancos independentes ou autoridade para escrever diretamente em serviços. Um especialista pode recomendar; o backend decide se a operação é permitida.

## Fontes de verdade
- **MFIT:** cadastro e dados operacionais de alunos/treinos, conforme capacidades MCP efetivamente comprovadas.
- **Histórico auxiliar:** eventos próprios, notas operacionais e snapshots derivados, preservando referência à fonte original e horário de consulta. Não substitui registros MFIT.
- **Financeiro próprio:** lançamentos, contas a receber/pagar e visão gerencial. Dados MFIT entram como eventos candidatos à conciliação, nunca como substituição silenciosa do livro financeiro.
- **Consentimento:** registro próprio auditável, com finalidade, origem, data, versão do texto/modelo autorizado e revogação.
- **Agenda:** disponibilidade e capacidade declaradas pelo proprietário e eventos efetivamente confirmados; sugestão de IA não é reserva.

## Modelo de dados operacional (conceitual)
- workspace: configuração e identidade do proprietário.
- student_reference: chave externa MFIT e metadados mínimos de apresentação.
- student_event: evento imutável, tipo, origem, horário de ocorrência/observação, referência externa e correlation ID.
- student_snapshot: visão derivada, com período consultado, completude e timestamp de atualização.
- training_plan / training_session / session_feedback: planejado separado do realizado e do relato do aluno.
- evaluation / evaluation_measurement: método, unidade, data, fonte e comparabilidade.
- follow_up_task / alert: estado, prioridade, prazo, regra geradora e deduplicação.
- finance_entry / receivable / payable / reconciliation: valores em centavos e trilha financeira.
- consent / message_template / message_outbox: finalidade, versão, destinatário referenciado, opt-out e entrega.
- automation_job / execution: schedule, chave idempotente, lease, estado, tentativa e evidência.
- approval / audit_event: fingerprint da proposta, ator, decisão, execução e resultado.

Os nomes são contratos conceituais, não migrations existentes. A escolha do banco e os schemas finais permanecem pendentes.

## Eventos, proveniência e frescor
Todo fato relevante deve distinguir observado, relatado, derivado, inferido e recomendado. Registrar source, observedAt, occurredAt quando aplicável, completeness, janela consultada e limitações. Falha de integração ou ausência de registro não significa ausência de atividade. Snapshots devem indicar se a leitura foi completa, parcial ou desconhecida.

## Dependências funcionais
1. Histórico depende de leitura MFIT validada, eventos próprios e persistência.
2. Alertas dependem de histórico, janelas e regras explícitas.
3. Dashboard depende de consultas agregadas com frescor e cobertura.
4. Resumo diário depende do dashboard, tarefas, agendamento e idempotência.
5. Análise técnica depende de planos, sessões realizadas, biblioteca e avaliações.
6. Previsões financeiras/retention dependem de histórico suficiente e métricas definidas.
7. Especialistas dependem de contratos de domínio e ferramentas limitadas.
8. Orquestrador depende de especialistas, política de risco, tracing e avaliação.
9. WhatsApp depende de provedor oficial, consentimento persistido, templates, outbox, opt-out e auditoria.
10. Automações recorrentes dependem de scheduler durável, leases, idempotência e kill switch.

## Adaptador MFIT
Encapsular exclusivamente ferramentas e schemas oficiais comprovados. Não inventar DTOs, acessar endpoints privados ou contornar limites MCP. Toda escrita exige leitura atualizada, preview, aprovação específica, confirmação idempotente e reconciliação.

## Adaptador WhatsApp
Usar provedor oficial contratado e APIs documentadas. Envio automático somente com consentimento ativo, finalidade compatível, template allowlist, limite operacional e regras do provedor atendidas. Opt-out bloqueia imediatamente novos envios e jobs pendentes. Mensagens livres, campanhas e ações fora do escopo autorizado exigem aprovação.

## Financeiro
Livro próprio em BRL, armazenando centavos inteiros. Lançamentos são auditáveis e reversões preservam histórico. Importações MFIT precisam de referência externa estável, unicidade transacional, idempotência e conciliação explícita. Previsões não devem ser exibidas sem amostra mínima e premissas transparentes.

## Fluxo de ações externas
1. Validar sessão, workspace e escopo.
2. Verificar capacidade oficial e estado atual da fonte.
3. Validar consentimento e política de risco.
4. Criar proposta/preview, correlation ID e chave idempotente.
5. Exibir destinatário, conteúdo, impacto e origem.
6. Solicitar aprovação quando exigida.
7. Confirmar no provedor com a mesma chave.
8. Reconciliar resultado e registrar auditoria.
9. Resultado incerto não provoca repetição cega.

## Scheduler e automações
Jobs devem usar outbox transacional, leases/locking, idempotency key, limites de tentativas, backoff, dead-letter/revisão manual e kill switch. Antes de executar ação externa, revalidar consentimento, estado e autorização; a autorização antiga não sobrevive a revogação.

## Segurança e privacidade
Sessões seguras, cookies HttpOnly/Secure/SameSite, CSRF, CORS restritivo, segredos em secret manager, validação de schemas, rate limiting, minimização de logs, segregação por workspace, backup e retenção controlada. Dados de crianças exigem minimização reforçada, acesso restrito e revisão LGPD específica.

## Observabilidade e auditoria
Usar correlation ID entre requisição, especialista, proposta, aprovação, job e provedor. Medir latência, falhas, retries, backlog, custo de IA, qualidade das respostas e reconciliações pendentes. Logs não devem armazenar conteúdo sensível ou dados identificáveis desnecessários. Auditoria de negócio é persistente e append-only.

## Fora do escopo v1
Multiusuário, convites, papéis de equipe, múltiplas contas MFIT, SaaS multi-tenant e billing SaaS.

## Decisões de infraestrutura pendentes
Banco, hospedagem, autenticação, provedor/modelo de IA, provedor oficial WhatsApp, scheduler, política de retenção e orçamento. Não declarar infraestrutura ou integrações reais antes de implementadas e testadas.
