# Arquitetura do Sistema — Treinador Ruan IA

## Decisão de produto v1
Aplicação de uso pessoal: um único operador humano, uma instalação/workspace e uma conta MFIT. Sem cadastro de usuários, convites, equipes, papéis delegados ou billing SaaS nesta fase.

## Visão lógica
Proprietário → Interface Web responsiva → API/backend privado → Casos de uso e domínio → Orquestrador de IA → Adaptadores oficiais (MFIT MCP e provedor WhatsApp).
O backend utiliza banco complementar para CRM auxiliar, financeiro próprio, consentimentos, tarefas, propostas, aprovações, idempotência e auditoria.

## Fontes de verdade
- MFIT: cadastro e dados operacionais de alunos/treinos, conforme capacidades MCP efetivamente comprovadas.
- Financeiro próprio: lançamentos, contas a receber/pagar e visão gerencial do estúdio. Dados MFIT entram como eventos candidatos à conciliação, nunca como substituição silenciosa do livro financeiro.
- Consentimento e autorização de comunicação: registro próprio auditável, com finalidade, origem, data, revogação e versão do texto/modelo autorizado.

## Responsabilidades
### Proprietário e autenticação
Somente o proprietário pode iniciar sessão. A identidade é validada no backend, nunca confiada a partir do navegador.

### Interface e produtividade
Dashboard diário com prioridades, alunos que precisam de atenção, tarefas, treinos pendentes de revisão, financeiro e mensagens aguardando aprovação. Exibir origem, período, lacunas e incertezas.

### Backend/API
Validar sessão, aplicar política single-owner, validar entrada/saída, coordenar casos de uso, aplicar rate limiting, transações e idempotência. Credenciais externas nunca chegam ao cliente.

### Domínio
Regras independentes de fornecedor/modelo: proveniência, validação de treino, financeiro em centavos, política de risco, consentimento, autorização de mensagem e aprovação.

### Orquestrador de IA
Montar apenas o contexto necessário, produzir saídas estruturadas e validar respostas. A IA recomenda e executa somente ações que passaram pelas políticas; não é autoridade para ultrapassar consentimento ou aprovação.

### Adaptador MFIT
Encapsular exclusivamente ferramentas e schemas oficiais comprovados. Não inventar DTOs, acessar endpoints privados ou contornar limites MCP. Toda escrita exige preview, aprovação específica, confirmação idempotente e reconciliação.

### Adaptador WhatsApp
Usar provedor oficial contratado e APIs documentadas. Envio automático somente com consentimento ativo, finalidade compatível, template allowlist, limite operacional e regras do provedor atendidas. Opt-out bloqueia imediatamente novos envios. Mensagens livres, campanhas e ações fora do escopo autorizado exigem aprovação.

### Financeiro
Livro próprio em BRL, armazenando centavos inteiros. Lançamentos devem ser auditáveis e reversões são novos eventos/estados, sem apagar histórico. Importações MFIT precisam de referência externa estável, idempotência e conciliação explícita.

### Motor de automação
Ações internas de baixo risco podem executar dentro de escopos previamente autorizados. Alterações MFIT, publicação de treinos, lançamentos/estornos financeiros e qualquer ação de alto risco exigem aprovação humana. Cada execução possui idempotency key, estado, evidência e trilha de auditoria; deve existir pausa global (kill switch).

## Fluxo de ações externas
1. Validar sessão e escopo.
2. Validar consentimento, capacidade e política de risco.
3. Criar proposta/preview e chave idempotente.
4. Exibir destinatário, conteúdo, impacto e origem.
5. Solicitar aprovação quando exigida.
6. Confirmar no provedor com a mesma chave.
7. Reconciliar resultado e registrar auditoria.
8. Resultado incerto não provoca repetição cega.

## Segurança e privacidade
Sessões seguras, cookies HttpOnly/Secure/SameSite, CSRF, CORS restritivo, segredos em secret manager, validação de schemas, rate limiting, minimização de logs, segregação por workspace, backup e retenção controlada. Dados de crianças exigem minimização reforçada, acesso restrito e revisão LGPD específica.

## Fora do escopo v1
Multiusuário, convites, papéis de equipe, múltiplas contas MFIT, SaaS multi-tenant e billing SaaS.

## Decisões de infraestrutura pendentes
Banco, hospedagem, autenticação, provedor/modelo de IA, provedor oficial WhatsApp, política de retenção e orçamento. Não declarar infraestrutura ou integrações reais antes de implementadas e testadas.
