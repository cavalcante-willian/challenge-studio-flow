import { type CalendarDate } from '@/domain/time/calendarDate/CalendarDate';
import { makeBrand } from '@/domain/value/makeBrand';

/** Uma data de calendário para os testes; o texto precisa já estar no formato `AAAA-MM-DD`. */
export const aCalendarDate = (text: string): CalendarDate =>
  makeBrand<string, 'CalendarDate'>(text);
