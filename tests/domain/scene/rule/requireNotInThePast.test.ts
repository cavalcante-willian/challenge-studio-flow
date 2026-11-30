import { describe, expect, it } from 'vitest';

import { recordDateInPastError } from '@/domain/errors/validation/recordDateInPastError';
import { type DateCheck } from '@/domain/scene/rule/DateCheck';
import { requireNotInThePast } from '@/domain/scene/rule/requireNotInThePast';

import { aCalendarDate } from '@tests/support/factories/aCalendarDate';

const checkOf = (date: string, today: string): DateCheck => ({
  date: aCalendarDate(date),
  today: aCalendarDate(today),
});

const outcomeOf = (input: DateCheck): unknown =>
  requireNotInThePast(input).resolve<unknown>(
    (accepted) => ({ accepted }),
    (error) => ({ error }),
  );

describe('domain · scene · rule · requireNotInThePast', () => {
  it('devolve a própria entrada quando a data é hoje', () => {
    const input = checkOf('2025-06-15', '2025-06-15');
    expect(outcomeOf(input)).toEqual({ accepted: input });
  });

  it('devolve a própria entrada quando a data é futura', () => {
    const input = checkOf('2025-06-16', '2025-06-15');
    expect(outcomeOf(input)).toEqual({ accepted: input });
  });

  it('devolve RecordDateInPast quando a data é anterior a hoje', () => {
    expect(outcomeOf(checkOf('2025-06-14', '2025-06-15'))).toEqual({
      error: recordDateInPastError(),
    });
  });
});
