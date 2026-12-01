import { describe, expect, it } from 'vitest';

import { isNonNegativeSafeInteger } from '@/domain/number/rule/isNonNegativeSafeInteger';

describe('domain · number · rule · isNonNegativeSafeInteger', () => {
  it.each([0, 1, 1024, Number.MAX_SAFE_INTEGER])('aceita %d', (value) => {
    expect(isNonNegativeSafeInteger(value)).toBe(true);
  });

  it.each([-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Number.NaN, Infinity, -Infinity])(
    'recusa %d',
    (value) => {
      expect(isNonNegativeSafeInteger(value)).toBe(false);
    },
  );
});
