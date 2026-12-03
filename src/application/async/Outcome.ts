/**
 * O desfecho de uma operação que pode ser superada por outra mais nova: ou ela terminou e o valor
 * vale, ou outra a superou e o valor, que chegou tarde, não deve mais aparecer. Ser superada não é
 * erro: não vai à tela, não é registrada como falha e não atualiza o estado.
 */
export type Outcome<T> =
  { readonly kind: 'completed'; readonly value: T } | { readonly kind: 'superseded' };
