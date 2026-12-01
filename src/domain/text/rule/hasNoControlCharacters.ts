import { type Rule } from '@/domain/rule/Rule';

/**
 * O texto não tem caractere de controle (tabulação, quebra de linha, `\u0000`...). Num campo de
 * uma linha só, nenhum serve: quebra a interface e, se o texto chega a um log, forja uma linha.
 */
export const hasNoControlCharacters: Rule<string> = (text) => !/\p{Cc}/u.test(text);
