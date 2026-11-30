import { describe, expect, it } from 'vitest';

import { isExistingCalendarDay } from '@/domain/time/calendarDate/rule/isExistingCalendarDay';

describe('domain · time · calendarDate · rule · isExistingCalendarDay', () => {
  it.each(['2025-06-15', '2024-02-29', '2000-02-29', '2025-12-31', '2025-01-01'])(
    'aceita %s, que existe',
    (text) => {
      expect(isExistingCalendarDay(text)).toBe(true);
    },
  );

  it.each(['2025-02-30', '2025-02-29', '1900-02-29', '2025-04-31'])(
    'recusa %s, dia que não existe naquele mês',
    (text) => {
      expect(isExistingCalendarDay(text)).toBe(false);
    },
  );

  it.each(['2025-00-10', '2025-13-10', '2025-06-00'])(
    'recusa %s, com mês ou dia zerado ou fora da faixa',
    (text) => {
      expect(isExistingCalendarDay(text)).toBe(false);
    },
  );
});
