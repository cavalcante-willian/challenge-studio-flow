import { describe, expect, it } from 'vitest';

import { layoutCopy } from '@/presentation/layout/layoutCopy';
import { mainNavigation } from '@/presentation/layout/mainNavigation';

describe('presentation · layout · mainNavigation', () => {
  it('tem o estúdio como único destino, na raiz', () => {
    expect(mainNavigation.map(({ label, to }) => ({ label, to }))).toEqual([
      { label: layoutCopy.studio, to: '/' },
    ]);
  });

  it('cada destino tem um ícone', () => {
    expect(mainNavigation.filter(({ icon }) => typeof icon !== 'object')).toEqual([]);
  });
});
