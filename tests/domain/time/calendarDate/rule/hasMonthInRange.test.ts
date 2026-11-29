import { describe, expect, it } from 'vitest';

import { hasMonthInRange } from '@/domain/time/calendarDate/rule/hasMonthInRange';

const inMonth = (month: number): boolean => hasMonthInRange({ year: 2025, month, day: 1 });

describe('domain · time · calendarDate · rule · hasMonthInRange', () => {
  it.each([1, 6, 12])('aceita o mês %i', (month) => {
    expect(inMonth(month)).toBe(true);
  });

  it.each([0, 13, -1])('recusa o mês %i', (month) => {
    expect(inMonth(month)).toBe(false);
  });
});
