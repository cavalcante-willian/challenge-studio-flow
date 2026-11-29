/**
 * Uma regra de negócio: uma função pura que diz se a entrada a atende. Dar nome à regra (em vez
 * de repetir a condição onde ela é usada) é o que impede a mesma fórmula de existir em dois
 * lugares com resultados diferentes.
 */
export type Rule<A> = (input: A) => boolean;
