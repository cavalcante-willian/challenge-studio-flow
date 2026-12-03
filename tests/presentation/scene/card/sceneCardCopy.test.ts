import { describe, expect, it } from 'vitest';

import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';

describe('presentation · scene · card · sceneCardCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(sceneCardCopy).filter((text) => text.trim() === '')).toEqual([]);
  });
});
