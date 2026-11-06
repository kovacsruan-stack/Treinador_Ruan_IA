# Status de Implementação

Atualizado: 2026-11-06

## Implementado na branch de fundação
- Configuração TypeScript estrita e workflow CI.
- Erros de domínio tipados e proveniência de dados.
- Snapshot de atividade que preserva desconhecido em vez de converter ausência em zero.
- Casos de uso tenant/workspace-scoped para leitura e análises.
- Política de preview e aprovação vinculada ao fingerprint exato.
- Confirmação com chave idempotente e reconciliação após resposta incerta.
- Máquina de estados para propostas.
- Validação de prescrição e gates de segurança para Kids e relatos de dor/restrição.
- Comparação de avaliações somente do mesmo aluno e tipo.
- Cálculo de completude de perfil.
- Validação de plano de treino e resumo de séries prescritas.
- Evento de auditoria append-only com validação de metadados.
- Caso de uso de auditoria com validação de workspace e fronteira transacional.
- Registro de capacidades de provedor e bloqueio fail-closed para operações não verificadas.
- Política de autorização single-owner: somente o identificador de proprietário configurado pode exercer permissões conhecidas.
- Configuração validada da instalação individual: ambiente, OWNER_ACTOR_ID, WORKSPACE_ID e TTL de sessão com limites seguros; sem armazenar segredos nessa configuração.
- Catálogo bibliográfico inicial para musculação, periodização, treinamento funcional, nutrição esportiva e consultoria online.
- Framework original em rascunho para estrutura de macro/meso/microciclos, métodos de treino, progressão, consultoria online e limites de nutrição.
- Posição ACSM 2026 para treinamento resistido adicionada como referência prioritária.
- Contrato TypeScript de referências de conhecimento com classificação de evidência, tópicos, população-alvo, limitações e gate de revisão humana.
- Porta de repositório e caso de uso de busca lexical por título, tópicos e autores; por padrão, somente fontes aprovadas são elegíveis. A busca semântica e a persistência concreta ainda não existem.
- Catálogo bibliográfico ampliado para anamnese, avaliação remota, análise de resultados, gestão de alunos, monitoramento de carga e fontes sobre lesões/retorno ao esporte.
- Contratos de domínio para avaliação remota com consentimento/limitações, comparação somente entre métricas compatíveis, eventos de relacionamento, aderência descritiva, carga sessão × PSE e sinalização de revisão quando houver preocupação relatada.
- Catálogo tipado de presets para séries tradicionais, progressão dupla, aquecimento, drop sets, rest-pause, bi-set, tri-set, pirâmide, tempo, RIR e cluster sets.
- Geração de rascunho legível para os campos de séries, intervalos e observações do MFIT; explicitamente não é DTO oficial e não realiza escrita externa.
- Regras de seleção por público, filtros para Kids e sinalização de revisão humana em intensificadores avançados.
- Caso de uso de preparação de preset com gates para experiência, público, técnica não validada e relatos de dor/restrição; métodos avançados ficam bloqueados quando há dor/restrição.
- Análise semanal de carga sessão-RPE com carga total, média diária, desvio-padrão, monotonia e strain, registrando exclusões e limitações; indicadores são descritivos e não diagnósticos.
- Exportações públicas dos módulos de domínio e aplicação pelo ponto de entrada `src/index.ts`.
- Testes de domínio para URL HTTPS, ano, datas e exigência de revisor antes de aprovar uma fonte.
- Governança da base de conhecimento: metadados, hierarquia de evidências, direitos autorais, revisão humana e limites de nutrição.
- Testes da política single-owner, auditoria, domínio e casos de uso.
- GitHub Actions CI validado em 2026-11-06 no commit 210d895: typecheck estrito aprovado e 82 testes aprovados (0 falhas), incluindo preparação segura de presets e análise semanal de carga. Execução: https://github.com/kovacsruan-stack/Treinador_Ruan_IA/actions/runs/42272879223.

## Decisão de escopo v1
- Um único usuário: proprietário.
- Uma instalação/workspace.
- Uma conta MFIT.
- Sem papéis delegados, convites, equipe ou billing SaaS.
- A identidade do proprietário deverá vir de autenticação validada no backend; a política de domínio isoladamente não autentica sessões.

## Ainda não implementado
- Autenticação real, sessão e armazenamento seguro de credenciais.
- Banco de dados, migrations e adapters concretos.
- Adaptador MFIT; schemas exatos por ação ainda precisam ser validados.
- API/backend HTTP e interface web.
- Orquestração real de IA e recuperação semântica da biblioteca técnica.
- Agendamento, observabilidade operacional e deploy.
- Ingestão de materiais completos legalmente obtidos, sínteses técnicas originais e validação humana.
- Revisão LGPD, threat model e testes de segurança de produção.

Não substituir contratos MFIT desconhecidos por DTOs inventados. Não executar escritas reais sem preview e aprovação explícita.
