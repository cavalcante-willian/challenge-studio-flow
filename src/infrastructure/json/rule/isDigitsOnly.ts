import { type Rule } from '@/domain/rule/Rule';

/**
 * O texto é só de algarismos, de um a quinze: sem sinal, sem ponto, sem espaço e sem notação
 * científica. Quinze algarismos cabem num inteiro seguro.
 */
export const isDigitsOnly: Rule<string> = (text) => /^\d{1,15}$/.test(text);
