import { type Production } from '@/domain/production/Production';

/**
 * As produções como a tela as mostra: ainda carregando, falhou com a mensagem para a pessoa, ou
 * chegaram. Cada variante diz tudo o que a tela precisa, e nenhuma deixa um campo sem sentido.
 */
export type ProductionsView =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failure'; readonly message: string }
  | { readonly kind: 'ready'; readonly productions: readonly Production[] };
