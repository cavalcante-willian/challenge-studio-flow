import { type Rule } from '@/domain/rule/Rule';

/**
 * O texto é um inteiro positivo em decimal, sem zero à esquerda, sinal nem ponto, e com no máximo
 * nove algarismos: bem abaixo de onde o número deixa de ser um inteiro seguro.
 */
export const isPositiveIntegerText: Rule<string> = (text) => /^[1-9]\d{0,8}$/.test(text);
