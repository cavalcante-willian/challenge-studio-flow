import { type Rule } from '@/domain/rule/Rule';

/** O segundo do instante vai de 00 a 59. Só vale para um texto que já tem o formato do instante. */
export const hasSecondInRange: Rule<string> = (text) => Number(text.slice(17, 19)) <= 59;
