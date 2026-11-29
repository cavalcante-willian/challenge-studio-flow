import { type Rule } from '@/domain/rule/Rule';

/** O número é um inteiro seguro e não negativo: o que uma posição pode ser. */
export const isValidPosition: Rule<number> = (value) => value >= 0 && Number.isSafeInteger(value);
