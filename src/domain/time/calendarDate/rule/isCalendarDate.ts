import { type Rule } from '@/domain/rule/Rule';
import { allOf } from '@/domain/rule/allOf';
import { hasCalendarFormat } from '@/domain/time/calendarDate/rule/hasCalendarFormat';
import { isExistingCalendarDay } from '@/domain/time/calendarDate/rule/isExistingCalendarDay';

/** O texto é uma data de calendário: tem o formato e é um dia que existe. */
export const isCalendarDate: Rule<string> = allOf([hasCalendarFormat, isExistingCalendarDay]);
