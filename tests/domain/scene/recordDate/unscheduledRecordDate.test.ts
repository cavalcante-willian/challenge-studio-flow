import { describe, expect, it } from 'vitest';

import { unscheduledRecordDate } from '@/domain/scene/recordDate/unscheduledRecordDate';

import { aCalendarDate } from '@tests/support/factories/aCalendarDate';

describe('domain · scene · recordDate · unscheduledRecordDate', () => {
  it('tem o texto vazio', () => {
    expect(unscheduledRecordDate.asText()).toBe('');
  });

  it.each(['0001-01-01', '2026-06-15', '9999-12-31'])(
    'nunca é anterior a dia nenhum (%s): não está no passado nem no futuro',
    (day) => {
      expect(unscheduledRecordDate.isBefore(aCalendarDate(day))).toBe(false);
    },
  );
});
