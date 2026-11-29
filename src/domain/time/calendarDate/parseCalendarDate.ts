import { type InvalidCalendarDate } from '@/domain/errors/validation/InvalidCalendarDate';
import { invalidCalendarDateError } from '@/domain/errors/validation/invalidCalendarDateError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type CalendarDate } from '@/domain/time/calendarDate/CalendarDate';
import { isCalendarDate } from '@/domain/time/calendarDate/rule/isCalendarDate';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `CalendarDate`: confere o formato e a existência do dia, e só então
 * marca o texto.
 */
export const parseCalendarDate = (text: string): Result<CalendarDate, InvalidCalendarDate> =>
  mapResult(requireThat(isCalendarDate, invalidCalendarDateError)(text), (valid) =>
    makeBrand<string, 'CalendarDate'>(valid),
  );
