import { describe, expect, it } from 'vitest';

import { isPageNumber } from '@/domain/page/rule/isPageNumber';

describe('domain · page · rule · isPageNumber', () => {
  it.each([1, 2, 1000])('aceita a página %d', (value) => {
    expect(isPageNumber(value)).toBe(true);
  });

  it.each([0, -1, 1.5, Number.NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'recusa a página %d: a primeira é a 1, e tem de ser inteiro',
    (value) => {
      expect(isPageNumber(value)).toBe(false);
    },
  );
});
