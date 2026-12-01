import { type Rule } from '@/domain/rule/Rule';
import { isCalendarDate } from '@/domain/time/calendarDate/rule/isCalendarDate';

/** A data do instante é um dia que existe no calendário (`2025-02-30T…` não existe). */
export const hasExistingInstantDay: Rule<string> = (text) => isCalendarDate(text.slice(0, 10));
