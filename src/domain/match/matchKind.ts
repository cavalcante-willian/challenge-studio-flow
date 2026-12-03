import { type Handlers } from '@/domain/match/Handlers';

/**
 * Despacha uma união discriminada pela tabela: chama a entrada do `kind` do valor, com o valor. É o
 * único ponto de despacho do projeto e a única função com asserção de tipo, porque o TypeScript não
 * correlaciona `value.kind` com a entrada da tabela. O que garante que ela serve é o tipo de
 * `handlers`, e por isso a tabela, e não esta função, é o que o compilador confere.
 *
 * @param value - a variante da união
 * @param handlers - uma entrada por `kind`
 * @returns o que a entrada do `kind` do valor devolveu
 */
export const matchKind = <U extends { readonly kind: string }, R>(
  value: U,
  handlers: Handlers<U, R>,
): R => (handlers[value.kind as U['kind']] as (variant: U) => R)(value);
