import { describe, expect, it } from 'vitest';

import { MAX_PAGE_SIZE } from '@/domain/page/MAX_PAGE_SIZE';
import { isPageSize } from '@/domain/page/rule/isPageSize';

describe('domain · page · rule · isPageSize', () => {
  it.each([1, 20, MAX_PAGE_SIZE])('aceita o tamanho %d', (value) => {
    expect(isPageSize(value)).toBe(true);
  });

  it.each([0, -1, 1.5, MAX_PAGE_SIZE + 1, 1000, Number.NaN])(
    'recusa o tamanho %d: tem de ser inteiro, de 1 até o teto',
    (value) => {
      expect(isPageSize(value)).toBe(false);
    },
  );
});
