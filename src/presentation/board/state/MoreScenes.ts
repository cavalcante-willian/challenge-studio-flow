/**
 * O que a coluna oferece depois das cenas que já chegaram: nada, a próxima página, a espera dela ou
 * a falha dela. `available` e `failed` trazem o número da página a pedir, e por isso quem pede
 * não faz conta.
 */
export type MoreScenes =
  | { readonly kind: 'none' }
  | { readonly kind: 'available'; readonly page: number }
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed'; readonly page: number; readonly message: string };
