import { describe, expect, it } from 'vitest';

import { isPositiveIntegerText } from '@/domain/scene/episode/rule/isPositiveIntegerText';

describe('domain · scene · episode · rule · isPositiveIntegerText', () => {
  it.each(['1', '10', '123456789'])('aceita %j', (text) => {
    expect(isPositiveIntegerText(text)).toBe(true);
  });

  it.each(['', '0', '01', '-1', '+1', '1.5', '1e3', ' 1', 'um', '1234567890'])(
    'recusa %j',
    (text) => {
      expect(isPositiveIntegerText(text)).toBe(false);
    },
  );
});
