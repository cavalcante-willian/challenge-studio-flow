import { type Rule } from '@/domain/rule/Rule';
import { allOf } from '@/domain/rule/allOf';
import { anyOf } from '@/domain/rule/anyOf';
import { divisibleBy } from '@/domain/time/calendarDate/rule/divisibleBy';
import { notDivisibleBy } from '@/domain/time/calendarDate/rule/notDivisibleBy';

/** O ano é bissexto: múltiplo de 4 que não é de 100, ou múltiplo de 400. */
export const isLeapYear: Rule<number> = anyOf([
  allOf([divisibleBy(4), notDivisibleBy(100)]),
  divisibleBy(400),
]);
