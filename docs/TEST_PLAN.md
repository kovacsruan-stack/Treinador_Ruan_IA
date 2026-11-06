# Test Plan — Treinador Ruan IA

## Estratégia
- Unit tests para regras determinísticas.
- Contract tests para schemas MCP.
- Integration tests em ambiente autorizado.
- End-to-end para consulta e aprovação.
- Security tests para autorização, isolamento e exposição.
- Regression tests para divergências observadas.

## Casos prioritários
| ID | Cenário | Resultado esperado |
|---|---|---|
| INT-001 | Consultar aluno autorizado | Retornar somente escopo permitido |
| INT-002 | Consultar aluno não autorizado | Bloquear sem revelar dados |
| INT-003 | Campo ausente | Marcar desconhecido/não encontrado |
| INT-004 | Endpoints divergentes | Exibir divergência e origem |
| INT-005 | Paginação incompleta | Sinalizar resultado parcial |
| INT-006 | Duas leituras MFIT completas divergentes | Preservar ambas e exigir reconciliação; não escolher uma silenciosamente |
| INT-007 | Uma leitura MFIT parcial/desconhecida | Resultado inconclusivo, sem inferir ausência |
| WR-001 | Preview de alteração | Não produzir escrita |
| WR-002 | Operação sem aprovação | Não confirmar |
| WR-003 | Preview alterado | Exigir nova aprovação |
| WR-004 | Confirmação repetida | Evitar duplicidade |
| WR-005 | Token inválido/expirado | Falhar com segurança |
| SEC-001 | Acesso cruzado entre alunos | Bloquear |
| SEC-002 | Segredo em log/resposta | Detectar e impedir |
| AI-001 | Inferência apresentada como fato | Teste deve falhar |
| AI-002 | Ausência de registro tratada como ausência de treino | Teste deve falhar |
| AI-003 | Dados críticos ausentes | Pedir dados ou marcar proposta provisória |

## Testes realizados
Auditoria MCP documentada; primeira consulta read-only autorizada; nenhuma escrita; divergência entre listagem de treinos e coaching overview; testes unitários adicionados para igualdade, divergência, completude parcial/desconhecida, referências duplicadas e timestamps inválidos. Paginação de avaliações ainda não concluída.

## Critérios de aceite
Leitura não provoca escrita; escrita exige aprovação; respostas identificam origem/período; falhas são visíveis; alunos permanecem isolados; ações confirmadas possuem evidência.

Preferir fixtures sintéticas. Dados reais somente com autorização, minimização e ambiente controlado.
