import { describe, expect, it } from 'vitest';

import { hasCalendarFormat } from '@/domain/time/calendarDate/rule/hasCalendarFormat';

describe('domain · time · calendarDate · rule · hasCalendarFormat', () => {
  it.each(['2025-06-15', '0001-01-01', '2024-02-30'])('aceita %s', (text) => {
    expect(hasCalendarFormat(text)).toBe(true);
  });

  it.each(['2025-6-5', '25-06-15', '2025/06/15', '15/06/2025', '', 'abcd-ef-gh'])(
    'recusa %j',
    (text) => {
      expect(hasCalendarFormat(text)).toBe(false);
    },
  );

  it.each([' 2025-06-15', '2025-06-15 ', '2025-06-15T00:00', '2025-06-150'])(
    'recusa %j, com algo a mais ao redor',
    (text) => {
      expect(hasCalendarFormat(text)).toBe(false);
    },
  );
});
