/** Diz se o texto começa com `http://` ou `https://`. */
export const hasHttpScheme = (text: string): boolean => /^https?:\/\/[^\s/]/.test(text);
