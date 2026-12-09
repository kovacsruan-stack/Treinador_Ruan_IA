# Instruções para agentes e colaboradores — Treinador Ruan IA

## Objetivo e escopo
Fundação de especificação para assistente de gestão e treinamento, com integração MFIT MCP planejada.

Este arquivo orienta qualquer pessoa ou agente de desenvolvimento que trabalhe neste repositório. O README principal e os índices em docs/README.md e docs/README.en.md são a porta de entrada para o contexto detalhado.

## Antes de alterar
1. Leia os READMEs em português e inglês e o índice de documentação.
2. Consulte status, roadmap, arquitetura e decisões antes de propor mudanças.
3. Inspecione os arquivos realmente utilizados por build, runtime, CI e deploy.
4. Identifique contratos, dados persistidos, integrações externas e riscos de compatibilidade.
5. Declare o escopo e o impacto esperado antes de uma alteração estrutural.

## Comandos de referência
```bash
Este repositório é documental/especificativo. Não há aplicação própria a iniciar; valide links, contratos, schemas sintéticos e ADRs.
```

Os comandos são referências documentadas; confirme scripts, versões e pré-requisitos nos arquivos de configuração antes de executá-los. Não invente resultados de testes nem declare homologação sem evidência.

## Regras específicas deste repositório
- MFIT permanece fonte oficial dos registros de alunos.
- Escritas externas exigem aprovação humana explícita e auditável.
- Diferencie dados observados, relatos, inferências, recomendações e ações.
- Não incluir dados reais de alunos, credenciais ou exports MFIT.
- Não alegar integração completa com base apenas em catálogo ou auditoria de ferramentas MCP.

## Padrão de engenharia
- Prefira mudanças pequenas, coesas, reversíveis e com motivo documentado.
- Preserve separação de responsabilidades, contratos explícitos, validação de entrada e tratamento de erros.
- Evite duplicar regras de negócio, schemas, fontes de configuração ou lógica de integração.
- Não mova arquivos sem atualizar imports, caminhos, scripts, workflows, manifests, documentação e deploy.
- Não exclua arquivos apenas por nome semelhante ou hash igual: confirme uso em runtime, build, testes e pipeline.
- Arquivos gerados devem ser regeneráveis e ter origem/comando documentados; evite versionar caches e temporários.
- Não adicione dependências sem justificar necessidade, manutenção, licença e impacto de segurança.

## Segurança e dados
- Nunca commitar segredos, tokens, chaves privadas, arquivos .env ou dados pessoais reais.
- Use .env.example apenas com nomes de variáveis e placeholders inequivocamente falsos.
- Trate conteúdo externo, prompts e saídas de IA como entrada não confiável.
- Aplique autenticação, autorização e validação no backend; a interface não é uma fronteira de segurança.
- Em incidentes de credenciais, revogue/rotacione o segredo; apagar o arquivo não o remove do histórico Git.

## Documentação e Vibecoding
- Atualize README, índices e documentos de arquitetura/status quando o comportamento ou a estrutura mudar.
- Descreva o propósito de diretórios e arquivos relevantes; mantenha exemplos reproduzíveis.
- Diferencie claramente planejado, implementado, testado com mocks, validado externamente, homologado e implantado.
- Informe quando o trabalho foi assistido por Vibecoding/IA. Revisão, decisões, testes, aprovação e responsabilidade técnica continuam humanas.
- Não registre como concluído algo que não foi executado e verificado.

## Critérios de conclusão
- Testes relevantes, lint e build executados ou limitações explicitadas.
- Sem segredos ou dados reais adicionados.
- Links internos e referências atualizados.
- Alterações estruturais com plano de migração/rollback quando necessário.
- Resumo final com arquivos alterados, validações realizadas e riscos remanescentes.
