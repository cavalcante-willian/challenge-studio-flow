import { type Rule } from '@/domain/rule/Rule';
import { type DateParts } from '@/domain/time/calendarDate/DateParts';

/** O mês está entre 1 e 12. */
export const hasMonthInRange: Rule<DateParts> = ({ month }) => month >= 1 && month <= 12;
