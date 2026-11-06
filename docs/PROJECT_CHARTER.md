# Project Charter — Treinador Ruan IA

## Visão
Construir um assistente de IA de uso pessoal para gestão integrada de alunos, treinamento, financeiro, acompanhamento e comunicação operacional, conectado ao MFIT por capacidades oficiais comprovadas.

## Usuário da primeira versão
- Um único usuário humano: proprietário/administrador.
- Uma instalação/workspace e uma conta MFIT.
- Sem cadastro de usuários, convites, equipes, papéis delegados ou cobrança SaaS na v1.

## Áreas atendidas
Musculação, funcional adulto, funcional Kids e consultoria online.

## Decisões confirmadas
1. Prioridade: produto integrado, começando por produtividade operacional.
2. Financeiro: livro próprio integrado ao MFIT por conciliação validada.
3. WhatsApp: envio automático para mensagens e finalidades previamente autorizadas, com consentimento ativo e modelos permitidos.
4. Automação: máxima autonomia em tarefas de baixo risco, com aprovação humana para ações importantes ou de alto risco.

## Objetivos
- Consultar informações autorizadas no MFIT.
- Consolidar contexto individual e identificar lacunas sem transformar ausência de registro em ausência de atividade.
- Apoiar criação/revisão de treinos, avaliações e comunicação.
- Gerir receitas, despesas e conciliação financeira em módulo próprio.
- Automatizar tarefas repetitivas e mensagens operacionais autorizadas.
- Registrar recomendações, consentimentos, aprovações e operações relevantes.
- Preservar rastreabilidade, privacidade e controle do proprietário.

## Limites
- MFIT permanece fonte oficial de seus próprios dados.
- Não acessar banco/endpoints privados, fazer scraping ou contornar permissões.
- Não diagnosticar doenças/lesões nem substituir profissionais habilitados.
- Não enviar mensagem sem consentimento válido, finalidade compatível e template autorizado.
- Não executar alterações MFIT, publicar treinos, lançar/estornar valores ou ações de alto risco sem aprovação específica.
- Não realizar operações em lote sem suporte e controles comprovados.

## Princípios
Segurança, privacidade, menor privilégio, explicabilidade, idempotência, auditoria append-only, minimização de dados, isolamento por workspace e separação entre integração, domínio, aplicação e interface.

## Critérios de sucesso
- Somente o proprietário autenticado acessa a aplicação.
- Consultas mostram origem, período e lacunas.
- Financeiro tem livro auditável, valores exatos e conciliação sem duplicidade.
- Mensagens automáticas respeitam consentimento, finalidade, templates, limites e opt-out.
- Ações importantes exigem aprovação vinculada à proposta exata.
- Execuções são rastreáveis e protegidas contra duplicidade.

## Pendências
Banco, hospedagem, autenticação, provedor/modelo de IA, provedor oficial WhatsApp, retenção/exclusão de dados e orçamento.
