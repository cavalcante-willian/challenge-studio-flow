import { describe, expect, it } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { scenePageQueryToParams } from '@/infrastructure/scene/scenePageQueryToParams';

import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';

describe('infrastructure · scene · scenePageQueryToParams', () => {
  it('pede a produção, a coluna, a ordem da posição, a página e o limite', () => {
    const query = aScenePageQuery({
      productionId: aProductionId('5'),
      step: 3,
      page: makeBrand<number, 'PageNumber'>(2),
      size: makeBrand<number, 'PageSize'>(50),
    });
    expect(scenePageQueryToParams(query)).toEqual({
      productionId: '5',
      step: '3',
      _sort: 'position,id',
      _order: 'asc,asc',
      _page: '2',
      _limit: '50',
    });
  });

  it('sempre envia o limite, para nunca depender do padrão do servidor', () => {
    expect(scenePageQueryToParams(aScenePageQuery())).toHaveProperty('_limit', '20');
  });

  it('monta os parâmetros sempre na mesma ordem', () => {
    expect(Object.keys(scenePageQueryToParams(aScenePageQuery()))).toEqual([
      'productionId',
      'step',
      '_sort',
      '_order',
      '_page',
      '_limit',
    ]);
  });
});
