import { type Rule } from '@/domain/rule/Rule';
import { divisibleBy } from '@/domain/time/calendarDate/rule/divisibleBy';

/** O número não é múltiplo do divisor. */
export const notDivisibleBy =
  (divisor: number): Rule<number> =>
  (value) =>
    !divisibleBy(divisor)(value);
