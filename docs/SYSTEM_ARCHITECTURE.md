# Arquitetura do Sistema — Treinador Ruan IA

## Decisão de produto v1
A primeira versão será uma aplicação de uso pessoal: um único operador humano (Ruan), uma única instalação/workspace e uma conta MFIT conectada. Não haverá cadastro de usuários, convites, equipes, papéis delegados ou cobrança SaaS nesta fase.

A arquitetura mantém limites internos por workspace para evitar mistura acidental de dados e permitir expansão futura, mas não implementa agora um sistema multi-tenant comercial.

## Visão lógica
Proprietário → Interface Web responsiva → API/backend privado → Casos de uso e domínio → Orquestrador de IA → Adaptador oficial MFIT MCP.
O backend também utiliza banco complementar para configurações, histórico de análises, propostas, aprovações e auditoria.

## Responsabilidades
### Proprietário e autenticação
Somente o proprietário pode iniciar sessão. A autenticação real será implementada no backend; o identificador do proprietário será configurado no ambiente seguro e nunca confiado a partir de campos enviados pelo navegador.

### Interface
Exibir alunos, treinos, avaliações, histórico e recomendações. Mostrar origem, período, lacunas e incertezas. Apresentar preview completo antes de qualquer escrita no MFIT.

### Backend/API
Validar sessão, aplicar política single-owner, validar entrada/saída, coordenar casos de uso, aplicar rate limiting e idempotência. Credenciais MFIT e segredos de IA nunca chegam ao cliente.

### Domínio
Regras determinísticas independentes de fornecedor/modelo, validações de treino, completude de perfil, proveniência, aprovações e auditoria.

### Orquestrador de IA
Montar somente o contexto necessário, solicitar respostas estruturadas e validar saída. A IA recomenda e explica; não é autoridade final para executar operações externas.

### Adaptador MFIT
Encapsular exclusivamente ferramentas e schemas oficiais comprovados. Preservar origem e incerteza, aplicar timeout e expor somente capacidades validadas. Não inventar DTOs, acessar endpoints privados ou contornar limites MCP.

### Banco complementar
Guardar configurações da instalação, histórico mínimo de análises, propostas, aprovações, idempotência e auditoria. MFIT continua sendo a fonte oficial de cadastro e dados de treino.

## Fluxo de escrita
1. Proprietário autenticado solicita a operação.
2. Backend valida a sessão e a identidade do proprietário.
3. Domínio valida regras, escopo e capacidade disponível.
4. Adaptador solicita preview oficial.
5. Interface mostra conteúdo, aluno/destinatários e impacto.
6. Proprietário aprova explicitamente aquela proposta.
7. Backend confirma o preview original com chave idempotente.
8. Resultado é reconciliado e auditado.
9. Resultado incerto nunca provoca repetição cega.

Qualquer mudança no conteúdo, destinatário ou escopo exige novo preview e nova aprovação.

## Segurança
Sessões seguras, cookies HttpOnly/Secure/SameSite quando aplicável, proteção CSRF, CORS restritivo, segredos no backend/secret manager, validação de schemas, rate limiting, logs mínimos e backups testados. A política single-owner não substitui autenticação nem autorização no servidor.

## Fora do escopo v1
Multiusuário, convites, papéis de equipe, múltiplas contas MFIT, SaaS multi-tenant, billing e permissões delegadas.

## Decisões pendentes
Provedor de autenticação, banco, hospedagem, provedor/modelo de IA e política operacional de retenção. Não declarar infraestrutura implementada antes de existir e ser testada.
