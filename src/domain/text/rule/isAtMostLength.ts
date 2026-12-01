import { type Rule } from '@/domain/rule/Rule';

/**
 * Monta a regra "o texto tem no máximo `max` caracteres". Conta caracteres, e não unidades de
 * UTF-16: um emoji vale um, e não dois.
 */
export const isAtMostLength =
  (max: number): Rule<string> =>
  (text) =>
    [...text].length <= max;
