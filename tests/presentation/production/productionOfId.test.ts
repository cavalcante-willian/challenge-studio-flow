import { describe, expect, it } from 'vitest';

import { productionOfId } from '@/presentation/production/productionOfId';

import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';

const one = aProduction({ id: aProductionId('1'), name: 'Renascer' });
const two = aProduction({ id: aProductionId('2'), name: 'Pantanal' });

describe('presentation · production · productionOfId', () => {
  it('é a produção do id, entre as que a lista tem', () => {
    expect(productionOfId([one, two], aProductionId('2'))).toEqual([two]);
  });

  it('não é a primeira da lista quando o id é de outra', () => {
    expect(productionOfId([one, two], aProductionId('2'))).not.toContain(one);
  });

  it('é uma lista vazia quando o id não está na lista, e quando a lista ainda é vazia', () => {
    expect([productionOfId([one, two], aProductionId('9')), productionOfId([], one.id)]).toEqual([
      [],
      [],
    ]);
  });

  it('é de uma só produção, mesmo que o id se repita', () => {
    expect(productionOfId([one, one], one.id)).toHaveLength(1);
  });
});
