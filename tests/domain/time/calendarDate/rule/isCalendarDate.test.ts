import { describe, expect, it } from 'vitest';

import { isCalendarDate } from '@/domain/time/calendarDate/rule/isCalendarDate';

describe('domain · time · calendarDate · rule · isCalendarDate', () => {
  it.each(['2025-06-15', '2024-02-29'])('aceita %s', (text) => {
    expect(isCalendarDate(text)).toBe(true);
  });

  it.each(['2025-6-5', '15/06/2025', ''])('recusa %j, de formato errado', (text) => {
    expect(isCalendarDate(text)).toBe(false);
  });

  it.each(['2025-02-30', '2025-13-01'])(
    'recusa %s, de formato certo mas dia inexistente',
    (text) => {
      expect(isCalendarDate(text)).toBe(false);
    },
  );
});
