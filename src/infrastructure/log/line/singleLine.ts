/**
 * Faz o texto caber numa linha só: quebra de linha e caractere de controle viram `_`, e os
 * separadores de linha e de parágrafo do Unicode também. Sem isto, um valor com quebra de linha e
 * um texto forjado dentro dele apareceria como uma linha que o sistema nunca escreveu (injeção de
 * log).
 */
export const singleLine = (text: string): string => text.replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, '_');
