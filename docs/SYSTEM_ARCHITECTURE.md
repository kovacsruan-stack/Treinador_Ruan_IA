# System Architecture — Treinador Ruan IA

## Estado
Arquitetura-alvo conceitual. Nenhum serviço ou infraestrutura descritos aqui devem ser considerados implementados.

## Visão lógica
Trainer → Web/Mobile Interface → Application API → Domain Services / AI Orchestrator → MFIT Integration Adapter → MFIT MCP.
A API e os serviços de domínio também utilizam o banco complementar para configurações, histórico de análises, aprovações e auditoria.

## Responsabilidades
### Interface
Autenticação, seleção explícita do aluno e escopo, apresentação de evidências/lacunas/recomendações e fluxo de aprovação.

### Application API
Autorização, validação, coordenação dos casos de uso, rate limiting, idempotência e tratamento de erros. Credenciais do MFIT nunca devem chegar ao cliente.

### Domain Services
Regras independentes do modelo de IA, cálculos determinísticos, validações e estados de aprovação.

### AI Orchestrator
Montagem do contexto mínimo necessário, chamada ao modelo e validação estruturada da resposta. Não é autoridade final para executar operações externas.

### MFIT Integration Adapter
Encapsular ferramentas e schemas MCP, normalizar respostas sem perder origem/incerteza, implementar timeout e expor somente operações comprovadas.

### Banco complementar
Configurações, regras versionadas, histórico de análises, aprovações, chaves de idempotência e auditoria. Evitar duplicar dados oficiais do MFIT sem justificativa e controles adequados.

## Fluxo de escrita
1. Usuário solicita operação.
2. API autentica e autoriza.
3. Domínio valida regras e escopo.
4. Adaptador solicita preview ao MFIT.
5. Interface apresenta conteúdo, destinatários e impacto.
6. Treinador aprova explicitamente aquela operação.
7. Backend confirma o preview original com idempotência.
8. Resultado é verificado e auditado.
9. Falhas ambíguas não provocam repetição cega.

Qualquer mudança no conteúdo exige novo preview e nova aprovação.

## Segurança e observabilidade
Segredos no backend/secret manager; validação de schemas; autorização por aluno/ação; logs mínimos; correlação por request/operation ID; retries apenas em operações seguras; segregação de ambientes; monitoramento de latência e falhas.

## Decisões pendentes
Stack, banco, provedor de IA, hospedagem e autenticação ainda não foram definidos. Não introduzir dependências antes de decisão arquitetural aprovada.
