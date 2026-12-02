import { describe, expect, it } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { scenePageQueryToParams } from '@/infrastructure/scene/scenePageQueryToParams';

import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';

describe('infrastructure · scene · scenePageQueryToParams', () => {
  it('pede a coluna, a ordem da posição com desempate pelo id, a página e o limite', () => {
    const query = aScenePageQuery({
      step: 3,
      page: makeBrand<number, 'PageNumber'>(2),
      size: makeBrand<number, 'PageSize'>(50),
    });
    expect(scenePageQueryToParams(query)).toEqual({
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
      'step',
      '_sort',
      '_order',
      '_page',
      '_limit',
    ]);
  });
});
