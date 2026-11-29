import { longMonths } from '@/domain/time/calendarDate/longMonths';
import { isLeapYear } from '@/domain/time/calendarDate/rule/isLeapYear';

/** Quantos dias tem o mês (de 1 a 12) naquele ano: fevereiro varia, os demais têm 30 ou 31. */
export const monthLength = (year: number, month: number): number =>
  month === 2 ? 28 + Number(isLeapYear(year)) : 30 + Number(longMonths.includes(month));
