import { describe, expect, it } from 'vitest';

import { invalidCalendarDateError } from '@/domain/errors/validation/invalidCalendarDateError';
import { parseRecordDate } from '@/domain/scene/recordDate/parseRecordDate';
import { unscheduledRecordDate } from '@/domain/scene/recordDate/unscheduledRecordDate';

import { aCalendarDate } from '@tests/support/factories/aCalendarDate';
import { outcomeOf } from '@tests/support/outcomeOf';

const textOf = (text: string): unknown => {
  const outcome = outcomeOf(parseRecordDate(text));
  return 'value' in outcome ? { text: outcome.value.asText() } : outcome;
};

describe('domain · scene · recordDate · parseRecordDate', () => {
  it('lê uma data de calendário como a cena com dia marcado', () => {
    expect(textOf('2025-07-20')).toEqual({ text: '2025-07-20' });
  });

  it('tira os espaços das pontas', () => {
    expect(textOf(' 2025-07-20 ')).toEqual({ text: '2025-07-20' });
  });

  it.each(['', '   '])('lê %j como a cena sem data, e é o mesmo valor nulo de sempre', (text) => {
    expect(outcomeOf(parseRecordDate(text))).toEqual({ value: unscheduledRecordDate });
  });

  it('uma data marcada sabe se é anterior a um dia', () => {
    const outcome = outcomeOf(parseRecordDate('2025-07-20'));
    expect('value' in outcome && outcome.value.isBefore(aCalendarDate('2025-07-21'))).toBe(true);
  });

  it.each(['2025-02-30', '15/03/2000', '2025-7-20', 'amanhã'])(
    'recusa %j com InvalidCalendarDate',
    (text) => {
      expect(textOf(text)).toEqual({ error: invalidCalendarDateError() });
    },
  );
});
