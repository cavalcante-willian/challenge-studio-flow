/**
 * O corpo JSON de uma produção como o servidor o devolve: id `1`, nome `Renascer`, uma descrição e
 * as cinco etapas de sempre (ids 1 a 5); cada campo se troca por `overrides`.
 */
export const aProductionJson = (
  overrides: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> => ({
  id: '1',
  name: 'Renascer',
  description: 'A story about a man and his dog',
  steps: [
    { id: 1, label: 'Roteirizado', description: 'Cenas roteirizadas' },
    { id: 2, label: 'Em pré-produção', description: 'Cenas em pré-produção' },
    { id: 3, label: 'Em gravação', description: 'Cenas em gravação' },
    { id: 4, label: 'Em pós-produção', description: 'Cenas em pós-produção' },
    { id: 5, label: 'Finalizado', description: 'Cenas finalizadas' },
  ],
  ...overrides,
});
