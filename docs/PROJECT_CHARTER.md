# Project Charter — Treinador Ruan IA

## Visão
Construir um assistente de IA de uso pessoal para apoiar a gestão dos alunos, análise de informações, planejamento e revisão de treinamentos, acompanhamento e comunicação operacional através da conta MFIT do proprietário.

## Usuário da primeira versão
- Um único usuário humano: o proprietário/administrador da instalação.
- Uma única instalação/workspace.
- Uma única conta MFIT conectada.
- Sem cadastro de usuários, convites, equipe, papéis delegados ou cobrança SaaS na v1.

## Áreas atendidas
- Musculação.
- Funcional adulto.
- Funcional Kids.
- Consultoria online.

## Objetivos
- Consultar informações autorizadas no MFIT.
- Consolidar contexto individual sem confundir ausência de registro com ausência de atividade.
- Identificar dados faltantes, divergências e tendências observáveis.
- Apoiar criação e revisão de treinos, avaliações e comunicação.
- Registrar recomendações, aprovações e operações relevantes.
- Manter o MFIT como fonte oficial dos cadastros e dados operacionais.
- Construir uma aplicação própria simples, segura e preparada para evolução futura.

## Fora de escopo da v1
- Substituir o MFIT como sistema oficial.
- Multiusuário, equipes, convites, papéis delegados ou SaaS comercial.
- Múltiplas contas MFIT.
- Alterar diretamente banco de dados ou endpoints privados do MFIT.
- Contornar permissões, scraping ou automação não autorizada.
- Diagnosticar doenças, lesões ou condições clínicas.
- Enviar mensagens ou alterar registros sem aprovação explícita.
- Operações em lote sem suporte e controles comprovados.

## Princípios
Segurança e privacidade; menor privilégio; explicabilidade; aprovação humana; idempotência; rastreabilidade; minimização de dados; separação entre integração, domínio, aplicação e interface; testabilidade.

## Critérios de sucesso
- Somente o proprietário autenticado consegue acessar a aplicação.
- Consultas autorizadas identificam origem e período.
- Lacunas e inconsistências são apresentadas sem invenção.
- Recomendações distinguem evidência, hipótese e orientação.
- Nenhuma escrita ocorre sem aprovação específica.
- Operações confirmadas são rastreáveis e protegidas contra duplicidade.
- Regras podem ser testadas sem chamadas reais ao MFIT.

## Decisões confirmadas
Uso individual na v1; MFIT como fonte oficial; uma instalação/workspace; arquitetura híbrida; IA como apoio decisório; autonomia condicionada às capacidades reais do MCP; nenhuma escrita sem aprovação humana explícita.

## Decisões pendentes
Banco, hospedagem, provedor/modelo de IA, provedor de autenticação, retenção/exclusão de dados e orçamento.
