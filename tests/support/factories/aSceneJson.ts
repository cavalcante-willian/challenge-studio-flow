/**
 * O corpo JSON de uma cena como o servidor do desafio o devolve, com o `columnId` que o domínio
 * ignora. Id `7`, etapa 3, posição 2048; cada campo se troca por `overrides`.
 */
export const aSceneJson = (
  overrides: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> => ({
  id: '7',
  productionId: '1',
  title: 'A Chegada',
  description: 'João chega à cidade',
  step: 3,
  columnId: 'column-3',
  position: 2048,
  episode: '1',
  recordDate: '2025-07-20',
  recordLocation: 'Estúdio Central',
  ...overrides,
});
