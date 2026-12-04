import { describe, expect, it } from 'vitest';

import { productionsLoadingView } from '@/presentation/production/productionsLoadingView';

describe('presentation · production · productionsLoadingView', () => {
  it('é a variante que carrega, sem mais nada', () => {
    expect(productionsLoadingView).toEqual({ kind: 'loading' });
  });
});
