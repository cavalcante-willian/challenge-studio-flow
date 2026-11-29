import { type Rule } from '@/domain/rule/Rule';

/** Compõe regras numa só, atendida quando ao menos uma é. Para na primeira que passa. */
export const anyOf =
  <A>(rules: readonly Rule<A>[]): Rule<A> =>
  (input) =>
    rules.some((rule) => rule(input));
