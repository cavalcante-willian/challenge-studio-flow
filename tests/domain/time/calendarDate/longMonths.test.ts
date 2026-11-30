import { describe, expect, it } from 'vitest';

import { longMonths } from '@/domain/time/calendarDate/longMonths';

describe('domain · time · calendarDate · longMonths', () => {
  it('lista os sete meses de 31 dias, numerados de 1 a 12', () => {
    expect(longMonths).toEqual([1, 3, 5, 7, 8, 10, 12]);
  });
});
