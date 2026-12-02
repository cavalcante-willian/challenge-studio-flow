import { describe, expect, it } from 'vitest';

import { isDigitsOnly } from '@/infrastructure/json/rule/isDigitsOnly';

describe('infrastructure · json · rule · isDigitsOnly', () => {
  it.each(['0', '7', '047', '100', '123456789012345'])('aceita %j', (text) => {
    expect(isDigitsOnly(text)).toBe(true);
  });

  it.each(['', ' ', '-1', '+1', '1.5', '1e3', '0x10', ' 5', '5 ', '1234567890123456', 'dez'])(
    'recusa %j',
    (text) => {
      expect(isDigitsOnly(text)).toBe(false);
    },
  );
});
