import { type Rule } from '@/domain/rule/Rule';

/** O minuto do instante vai de 00 a 59. Só vale para um texto que já tem o formato do instante. */
export const hasMinuteInRange: Rule<string> = (text) => Number(text.slice(14, 16)) <= 59;
