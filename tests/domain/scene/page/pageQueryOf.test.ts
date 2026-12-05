import { describe, expect, it } from 'vitest';

import { invalidPageNumberError } from '@/domain/errors/validation/invalidPageNumberError';
import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { pageQueryOf } from '@/domain/scene/page/pageQueryOf';

import { aProductionId } from '@tests/support/factories/aProductionId';
import { outcomeOf } from '@tests/support/outcomeOf';

const PRODUCTION = aProductionId('4');

describe('domain · scene · page · pageQueryOf', () => {
  it('monta a consulta da produção, da etapa e da página, com o tamanho do projeto', () => {
    expect(outcomeOf(pageQueryOf(PRODUCTION, 3, 2))).toEqual({
      value: { productionId: '4', step: 3, page: 2, size: DEFAULT_PAGE_SIZE },
    });
  });

  it.each([0, -1, 1.5, Number.NaN])('recusa a página %s com InvalidPageNumber', (page) => {
    expect(outcomeOf(pageQueryOf(PRODUCTION, 1, page))).toEqual({
      error: invalidPageNumberError(),
    });
  });
});
