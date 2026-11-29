import { type Rule } from '@/domain/rule/Rule';

/** Compõe regras numa só, atendida quando todas são. Para na primeira que falha. */
export const allOf =
  <A>(rules: readonly Rule<A>[]): Rule<A> =>
  (input) =>
    rules.every((rule) => rule(input));
