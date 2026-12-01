import { describe, expect, it } from 'vitest';

import { isSceneTitle } from '@/domain/scene/title/rule/isSceneTitle';

describe('domain · scene · title · rule · isSceneTitle', () => {
  it.each(['A Chegada', 'a', 'a'.repeat(80)])('aceita o título de %j', (text) => {
    expect(isSceneTitle(text)).toBe(true);
  });

  it.each([
    ['vazio', ''],
    ['só de espaços', '   '],
    ['longo demais', 'a'.repeat(81)],
    ['com tabulação', 'A\tChegada'],
    ['com quebra de linha', 'A\nChegada'],
  ])('recusa o título %s', (_what, text) => {
    expect(isSceneTitle(text)).toBe(false);
  });
});
