import { describe, expect, it } from 'vitest';

import { invalidPageNumberError } from '@/domain/errors/validation/invalidPageNumberError';
import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { pageQueryOf } from '@/domain/scene/page/pageQueryOf';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · page · pageQueryOf', () => {
  it('monta a consulta da etapa e da página, com o tamanho de página do projeto', () => {
    expect(outcomeOf(pageQueryOf(3, 2))).toEqual({
      value: { step: 3, page: 2, size: DEFAULT_PAGE_SIZE },
    });
  });

  it.each([0, -1, 1.5, Number.NaN])('recusa a página %s com InvalidPageNumber', (page) => {
    expect(outcomeOf(pageQueryOf(1, page))).toEqual({ error: invalidPageNumberError() });
  });
});
