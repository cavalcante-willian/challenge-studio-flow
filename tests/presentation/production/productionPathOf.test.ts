import { describe, expect, it } from 'vitest';

import { productionPathOf } from '@/presentation/production/productionPathOf';

import { aProductionId } from '@tests/support/factories/aProductionId';

describe('presentation · production · productionPathOf', () => {
  it('o caminho do quadro de uma produção é /producoes/ e o id', () => {
    expect(productionPathOf(aProductionId('1'))).toBe('/producoes/1');
  });

  it('codifica o id, que é texto de fora, para ele não virar outro caminho', () => {
    expect(productionPathOf(aProductionId('a/b?c'))).toBe('/producoes/a%2Fb%3Fc');
  });
});
