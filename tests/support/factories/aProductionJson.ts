/**
 * O corpo JSON de uma produção como o servidor do desafio o devolve: id `1`, nome `Renascer` e uma
 * descrição; cada campo se troca por `overrides`.
 */
export const aProductionJson = (
  overrides: Readonly<Record<string, unknown>> = {},
): Record<string, unknown> => ({
  id: '1',
  name: 'Renascer',
  description: 'A story about a man and his dog',
  ...overrides,
});
