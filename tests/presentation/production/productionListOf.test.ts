import { describe, expect, it } from 'vitest';

import { productionListOf } from '@/presentation/production/productionListOf';

import { aProduction } from '@tests/support/factories/aProduction';

describe('presentation · production · productionListOf', () => {
  it('carregando e depois de uma falha, não há produção a oferecer', () => {
    expect(productionListOf({ kind: 'loading' })).toEqual([]);
    expect(productionListOf({ kind: 'failure', message: 'x' })).toEqual([]);
  });

  it('com as produções, devolve a lista que chegou, na mesma ordem', () => {
    const productions = [aProduction(), aProduction({ name: 'Outra' })];
    expect(productionListOf({ kind: 'ready', productions })).toBe(productions);
  });
});
