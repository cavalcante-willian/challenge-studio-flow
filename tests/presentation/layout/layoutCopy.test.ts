import { describe, expect, it } from 'vitest';

import { layoutCopy } from '@/presentation/layout/layoutCopy';

describe('presentation · layout · layoutCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(layoutCopy).filter((text) => text.trim() === '')).toEqual([]);
  });

  it('o nome do produto é StudioFlow', () => {
    expect(layoutCopy.brand).toBe('StudioFlow');
  });
});
