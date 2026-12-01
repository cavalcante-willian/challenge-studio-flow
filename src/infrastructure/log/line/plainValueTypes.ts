/**
 * Os tipos de valor que viram texto no log. Um objeto, uma lista ou uma função não entram: o
 * objeto inteiro pode trazer o que ninguém previu, e o dado chega como campo nomeado e simples.
 */
export const plainValueTypes: ReadonlySet<string> = new Set([
  'string',
  'number',
  'boolean',
  'undefined',
  'null',
]);
