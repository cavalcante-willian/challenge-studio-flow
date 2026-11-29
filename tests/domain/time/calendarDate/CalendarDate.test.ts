import { describe, expectTypeOf, it } from 'vitest';

import { type CalendarDate } from '@/domain/time/calendarDate/CalendarDate';

describe('domain · time · calendarDate · CalendarDate', () => {
  it('é um texto marcado, que continua sendo lido como texto', () => {
    expectTypeOf<CalendarDate>().toExtend<string>();
  });

  it('não aceita um texto solto', () => {
    // @ts-expect-error o texto precisa passar por parseCalendarDate
    const bare: CalendarDate = '2025-06-15';
    expectTypeOf(bare).toEqualTypeOf<CalendarDate>();
  });
});
