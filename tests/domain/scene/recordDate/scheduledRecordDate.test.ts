import { describe, expect, it } from 'vitest';

import { scheduledRecordDate } from '@/domain/scene/recordDate/scheduledRecordDate';

import { aCalendarDate } from '@tests/support/factories/aCalendarDate';

describe('domain · scene · recordDate · scheduledRecordDate', () => {
  const recordDate = scheduledRecordDate(aCalendarDate('2026-06-15'));

  it('devolve a data como texto', () => {
    expect(recordDate.asText()).toBe('2026-06-15');
  });

  it.each([
    ['um dia depois', '2026-06-16', true],
    ['o mesmo dia', '2026-06-15', false],
    ['um dia antes', '2026-06-14', false],
    ['o ano seguinte', '2027-01-01', true],
  ])('é anterior a %s? %s', (_what, day, expected) => {
    expect(recordDate.isBefore(aCalendarDate(day))).toBe(expected);
  });
});
