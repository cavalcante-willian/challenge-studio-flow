import { type Rule } from '@/domain/rule/Rule';

/** O número é múltiplo do divisor. */
export const divisibleBy =
  (divisor: number): Rule<number> =>
  (value) =>
    value % divisor === 0;
