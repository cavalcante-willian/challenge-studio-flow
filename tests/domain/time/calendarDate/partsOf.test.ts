import { describe, expect, it } from 'vitest';

import { partsOf } from '@/domain/time/calendarDate/partsOf';

describe('domain · time · calendarDate · partsOf', () => {
  it('separa ano, mês e dia como números', () => {
    expect(partsOf('2025-06-15')).toEqual({ year: 2025, month: 6, day: 15 });
  });

  it('descarta os zeros à esquerda', () => {
    expect(partsOf('0999-01-09')).toEqual({ year: 999, month: 1, day: 9 });
  });
});
