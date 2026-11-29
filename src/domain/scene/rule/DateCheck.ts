import { type CalendarDate } from '@/domain/time/calendarDate/CalendarDate';

/** O que a regra da data de gravação precisa: a data escolhida e o dia de hoje. */
export interface DateCheck {
  readonly date: CalendarDate;
  readonly today: CalendarDate;
}
