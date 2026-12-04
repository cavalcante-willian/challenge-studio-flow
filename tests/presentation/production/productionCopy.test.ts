import { describe, expect, it } from 'vitest';

import { productionCopy } from '@/presentation/production/productionCopy';

describe('presentation · production · productionCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(productionCopy).filter((text) => text.trim() === '')).toEqual([]);
  });
});
