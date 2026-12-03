import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { hasMorePages } from '@/domain/page/rule/hasMorePages';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('domain · page · rule · hasMorePages', () => {
  it('sem nenhum item, não há mais páginas', () => {
    expect(hasMorePages(1, aTotalCount(0))).toBe(false);
  });

  it('uma página cheia que cobre o total exato não deixa mais nada', () => {
    expect(hasMorePages(1, aTotalCount(DEFAULT_PAGE_SIZE))).toBe(false);
  });

  it('um item além da página cheia pede a seguinte', () => {
    expect(hasMorePages(1, aTotalCount(DEFAULT_PAGE_SIZE + 1))).toBe(true);
  });

  it('com duas páginas carregadas, o total de duas páginas cheias está coberto', () => {
    expect([
      hasMorePages(2, aTotalCount(2 * DEFAULT_PAGE_SIZE)),
      hasMorePages(2, aTotalCount(2 * DEFAULT_PAGE_SIZE + 1)),
    ]).toEqual([false, true]);
  });
});
