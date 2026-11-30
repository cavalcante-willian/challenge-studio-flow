import { type Rule } from '@/domain/rule/Rule';
import { type DateParts } from '@/domain/time/calendarDate/DateParts';
import { monthLength } from '@/domain/time/calendarDate/monthLength';

/** O dia existe naquele mês e ano. Só vale para um mês entre 1 e 12. */
export const hasDayInMonth: Rule<DateParts> = ({ year, month, day }) =>
  day >= 1 && day <= monthLength(year, month);
