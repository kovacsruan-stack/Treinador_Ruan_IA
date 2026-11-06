# Análise de carga de treino

## Implementação
`src/domain/training-load-analysis.ts` agrega sessões concluídas por semana UTC e calcula:
- carga por sessão = duração em minutos × PSE da sessão;
- carga semanal total;
- média diária considerando os sete dias;
- desvio-padrão diário;
- monotonia = média diária ÷ desvio-padrão;
- strain = carga semanal × monotonia.

Registros com duração/PSE inválidos são excluídos com motivo. Misturar alunos ou duplicar sessões gera erro. Semanas sem sessões não são fabricadas nem interpoladas.

## Limitações
Esses indicadores são descritores históricos, dependem de consistência do autorrelato e não diagnosticam fadiga, prontidão, risco de lesão ou necessidade de repouso. Não utilizar limiares isolados para tomar decisões clínicas ou prescrever progressões. Comparações exigem mesma escala, protocolo, modalidade e contexto. A aplicação não presume que a ausência de registro signifique ausência de treino.

## Integração
O caso de uso `PrepareTrainingPreset` prepara um rascunho para revisão. Métodos avançados são rejeitados para iniciantes e Kids; métodos avançados com dor/restrição relatada ficam bloqueados até avaliação. Nenhum módulo escreve no MFIT.
