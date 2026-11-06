# Política de Segurança e Privacidade — Treinador Ruan IA

## Objetivo
Proteger os dados pessoais dos alunos e impedir alterações não autorizadas no MFIT ou na aplicação.

## Modelo de acesso v1
A aplicação é de uso individual. Existe apenas um principal humano autorizado: o proprietário configurado na instalação. Não existem papéis de assistente, treinador adicional ou visualizador na v1.

A política de autorização single-owner já existe no domínio da aplicação, mas não representa autenticação pronta. O backend ainda deverá validar sessão, identidade e expiração antes de construir o ator autorizado. Nunca confiar em actorId, workspaceId ou permissões enviados livremente pelo cliente.

## Dados pessoais
Dados de alunos são pessoais e podem incluir dados sensíveis relacionados à saúde. Aplicar LGPD, finalidade específica, minimização e retenção limitada. Não coletar ou armazenar dados sem necessidade definida. A IA deve receber somente o contexto mínimo necessário.

## Segredos e sessão
Credenciais MFIT, tokens de IA e chaves devem permanecer no backend/secret manager. Não registrar segredos em logs, respostas, prompts de depuração ou repositório. Implementar sessão segura, expiração, revogação e proteção contra CSRF quando aplicável.

## Integração MFIT
Usar somente ferramentas e permissões oficiais. Não acessar banco ou endpoints privados, nem contornar limites MCP. Vincular confirmação ao preview aprovado e usar idempotência. Escritas sempre exigem aprovação específica do proprietário.

## Logs e auditoria
Registrar ator lógico, operação, recurso lógico, timestamp, resultado e correlação. Não registrar senhas, tokens, contatos completos ou payloads pessoais integrais. Eventos de auditoria são append-only.

## Segurança de aplicação
Validação de entrada/saída, proteção contra injection e SSRF, CORS restritivo, rate limiting, criptografia em trânsito/repouso, dependências monitoradas, backups testados e segregação de ambientes.

## Ciclo de vida e incidentes
Antes de produção, definir categorias, finalidade/base legal, retenção, acesso/correção/exclusão, backups, resposta a incidentes e responsabilidades de tratamento. Em incidente, interromper operações afetadas, preservar evidências, revogar credenciais comprometidas, avaliar impacto e documentar correções.

Esta política é uma base técnica e exige revisão antes de produção.
