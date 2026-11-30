import { describe, expect, it } from 'vitest';

import { invalidCalendarDateError } from '@/domain/errors/validation/invalidCalendarDateError';
import { parseCalendarDate } from '@/domain/time/calendarDate/parseCalendarDate';

const outcomeOf = (text: string): unknown =>
  parseCalendarDate(text).resolve<unknown>(
    (date) => ({ date }),
    (error) => ({ error }),
  );

describe('domain · time · calendarDate · parseCalendarDate', () => {
  it.each(['2025-06-15', '2024-02-29'])('lê %s como a própria data', (text) => {
    expect(outcomeOf(text)).toEqual({ date: text });
  });

  it.each(['2025-6-5', '15/06/2025', '2025-02-30', '2025-13-01', ''])(
    'recusa %j com InvalidCalendarDate',
    (text) => {
      expect(outcomeOf(text)).toEqual({ error: invalidCalendarDateError() });
    },
  );
});
