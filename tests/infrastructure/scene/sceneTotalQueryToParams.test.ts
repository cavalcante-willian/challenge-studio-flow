import { describe, expect, it } from 'vitest';

import { sceneTotalQueryToParams } from '@/infrastructure/scene/sceneTotalQueryToParams';

import { aProductionId } from '@tests/support/factories/aProductionId';

describe('infrastructure · scene · sceneTotalQueryToParams', () => {
  it('pede a produção e uma página de uma cena, porque o total vem no cabeçalho', () => {
    expect(sceneTotalQueryToParams(aProductionId('5'))).toEqual({
      productionId: '5',
      _page: '1',
      _limit: '1',
    });
  });

  it('monta os parâmetros sempre na mesma ordem', () => {
    expect(Object.keys(sceneTotalQueryToParams(aProductionId('5')))).toEqual([
      'productionId',
      '_page',
      '_limit',
    ]);
  });

  it('sempre envia o limite, para nunca depender do padrão do servidor', () => {
    expect(sceneTotalQueryToParams(aProductionId('5'))).toHaveProperty('_limit', '1');
  });
});
