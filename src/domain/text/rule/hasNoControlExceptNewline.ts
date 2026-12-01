import { type Rule } from '@/domain/rule/Rule';

/**
 * O texto não tem caractere de controle, exceto a quebra de linha (`\n`). É a regra de um campo de
 * várias linhas, que precisa da quebra e de mais nada.
 */
export const hasNoControlExceptNewline: Rule<string> = (text) => !/(?!\n)\p{Cc}/u.test(text);
