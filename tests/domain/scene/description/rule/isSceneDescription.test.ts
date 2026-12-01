import { describe, expect, it } from 'vitest';

import { isSceneDescription } from '@/domain/scene/description/rule/isSceneDescription';

describe('domain · scene · description · rule · isSceneDescription', () => {
  it.each(['', 'uma linha', 'duas\nlinhas', 'a'.repeat(500)])('aceita %j', (text) => {
    expect(isSceneDescription(text)).toBe(true);
  });

  it.each([
    ['longa demais', 'a'.repeat(501)],
    ['com tabulação', 'a\tb'],
    ['com retorno de carro', 'a\rb'],
  ])('recusa a descrição %s', (_what, text) => {
    expect(isSceneDescription(text)).toBe(false);
  });
});
