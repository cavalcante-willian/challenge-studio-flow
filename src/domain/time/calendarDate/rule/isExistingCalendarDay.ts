import { type Rule } from '@/domain/rule/Rule';
import { allOf } from '@/domain/rule/allOf';
import { partsOf } from '@/domain/time/calendarDate/partsOf';
import { hasDayInMonth } from '@/domain/time/calendarDate/rule/hasDayInMonth';
import { hasMonthInRange } from '@/domain/time/calendarDate/rule/hasMonthInRange';

/** O texto `AAAA-MM-DD` é um dia que existe no calendário (`2025-02-30` não existe). */
export const isExistingCalendarDay: Rule<string> = (text) =>
  allOf([hasMonthInRange, hasDayInMonth])(partsOf(text));
