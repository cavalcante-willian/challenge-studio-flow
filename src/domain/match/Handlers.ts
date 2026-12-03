/**
 * A tabela de uma decisão sobre uma união discriminada: uma entrada obrigatória por `kind`, que
 * recebe a variante certa. Faltar uma entrada é erro de compilação, e uma variante nova na união
 * quebra todo lugar que a consome.
 *
 * @typeParam U - a união, cada variante com um `kind` literal
 * @typeParam R - o que cada entrada devolve
 */
export type Handlers<U extends { readonly kind: string }, R> = {
  [K in U['kind']]: (variant: Extract<U, { kind: K }>) => R;
};
