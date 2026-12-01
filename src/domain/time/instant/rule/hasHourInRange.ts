import { type Rule } from '@/domain/rule/Rule';

/** A hora do instante vai de 00 a 23. Só vale para um texto que já tem o formato do instante. */
export const hasHourInRange: Rule<string> = (text) => Number(text.slice(11, 13)) <= 23;
