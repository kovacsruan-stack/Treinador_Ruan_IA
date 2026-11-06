# Security & Privacy Policy — Treinador Ruan IA

## Objetivo
Proteger dados pessoais e impedir alterações não autorizadas no MFIT ou em sistemas futuros.

## Princípios
Privacy by design/default, minimização, menor privilégio, finalidade específica, transparência, retenção limitada e rastreabilidade.

## Dados pessoais
Dados de alunos são pessoais e podem incluir dados sensíveis relacionados à saúde. O tratamento deve observar a LGPD e orientações jurídicas aplicáveis. Não coletar ou armazenar dados sem finalidade e necessidade definidas.

## Controle de acesso
Autenticação obrigatória na aplicação futura; autorização no backend por recurso e ação; isolamento por aluno/organização; MFA recomendado para perfis administrativos; segredos em secret manager; revogação de sessões comprometidas.

## Integração MFIT
Usar somente ferramentas/permissões oficiais. Não acessar banco ou endpoints privados, nem contornar limites MCP. Vincular confirmação ao preview aprovado e usar idempotência.

## Logs
Registrar ator, operação, recurso lógico, timestamp, resultado e correlação. Não registrar senhas, tokens, contatos completos ou payloads pessoais integrais sem necessidade justificada.

## Ciclo de vida
Antes de produção, definir categorias, finalidade/base legal, retenção, acesso/correção/exclusão, backups, resposta a incidentes e responsabilidades de tratamento.

## Segurança de aplicação
Validação de entrada/saída, proteção contra injection e SSRF, CSRF quando aplicável, CORS restritivo, rate limiting, gestão segura de sessão, criptografia em trânsito/repouso, dependências monitoradas, backups testados e segregação de ambientes.

## Incidentes
Interromper operações afetadas, preservar evidências, revogar credenciais comprometidas, avaliar impacto, seguir plano de resposta e documentar correções.

Este documento é política inicial e exige revisão antes de produção.
