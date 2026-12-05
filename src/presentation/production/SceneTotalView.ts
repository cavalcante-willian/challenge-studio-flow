/**
 * O total de cenas de uma produção como o cartão o mostra: ainda contando, sem conseguir contar ou
 * contado. A falha não leva a mensagem: o total é um detalhe do cartão, e não um motivo para
 * alarmar quem só quer escolher a produção.
 */
export type SceneTotalView =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failure' }
  | { readonly kind: 'ready'; readonly total: number };
