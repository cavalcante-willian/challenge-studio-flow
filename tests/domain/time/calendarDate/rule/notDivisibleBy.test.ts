import { describe, expect, it } from 'vitest';

import { notDivisibleBy } from '@/domain/time/calendarDate/rule/notDivisibleBy';

describe('domain · time · calendarDate · rule · notDivisibleBy', () => {
  it.each([1, 50, 101, 399])('aceita o %i, que não é múltiplo de 100', (value) => {
    expect(notDivisibleBy(100)(value)).toBe(true);
  });

  it.each([0, 100, 1900, 2000])('recusa o múltiplo %i de 100', (value) => {
    expect(notDivisibleBy(100)(value)).toBe(false);
  });
});
