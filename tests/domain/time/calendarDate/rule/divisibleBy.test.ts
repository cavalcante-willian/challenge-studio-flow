import { describe, expect, it } from 'vitest';

import { divisibleBy } from '@/domain/time/calendarDate/rule/divisibleBy';

describe('domain · time · calendarDate · rule · divisibleBy', () => {
  it.each([0, 4, 8, 400])('aceita o múltiplo %i de 4', (value) => {
    expect(divisibleBy(4)(value)).toBe(true);
  });

  it.each([1, 2, 6, 399])('recusa o %i, que não é múltiplo de 4', (value) => {
    expect(divisibleBy(4)(value)).toBe(false);
  });
});
