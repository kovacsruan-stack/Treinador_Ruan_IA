# Project Charter — Treinador Ruan IA

## Visão
Construir um assistente de IA que apoie a gestão de alunos, análise de informações, planejamento e revisão de treinamentos, acompanhamento e comunicação operacional.

## Públicos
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
- Evoluir para aplicação própria, desacoplada do provedor de IA e do MFIT.

## Fora de escopo nesta fase
- Substituir o MFIT como sistema oficial.
- Alterar diretamente banco de dados ou endpoints privados do MFIT.
- Contornar permissões, scraping ou automação não autorizada.
- Diagnosticar doenças, lesões ou condições clínicas.
- Enviar mensagens ou alterar registros sem aprovação explícita.
- Operações em lote sem suporte e controles comprovados.

## Princípios
Segurança e privacidade; menor privilégio; explicabilidade; aprovação humana; idempotência; rastreabilidade; separação entre integração, domínio, aplicação e interface; testabilidade.

## Critérios de sucesso
- Consultas autorizadas identificam origem e período.
- Lacunas e inconsistências são apresentadas sem invenção.
- Recomendações distinguem evidência, hipótese e orientação.
- Nenhuma escrita ocorre sem aprovação específica.
- Operações confirmadas são rastreáveis e protegidas contra duplicidade.
- Regras podem ser testadas sem chamadas reais ao MFIT.

## Decisões confirmadas
MFIT como fonte oficial; arquitetura híbrida; autonomia mista condicionada às capacidades reais do MCP; documentação e validação antes da implementação.

## Decisões pendentes
Stack, banco, hospedagem, provedor/modelo de IA, autenticação, retenção e exclusão de dados, disponibilidade e orçamento.
