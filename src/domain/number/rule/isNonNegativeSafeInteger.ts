import { type Rule } from '@/domain/rule/Rule';

/** O número é um inteiro seguro e não negativo: zero, ou um positivo que não perde precisão. */
export const isNonNegativeSafeInteger: Rule<number> = (value) =>
  value >= 0 && Number.isSafeInteger(value);
