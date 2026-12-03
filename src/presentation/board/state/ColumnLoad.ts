import { type TotalCount } from '@/domain/page/TotalCount';
import { type MoreScenes } from '@/presentation/board/state/MoreScenes';

/**
 * O estado do carregamento de uma coluna, sempre uma destas variantes, e nunca três booleanos:
 * `idle` ainda não pediu, `loading` espera a primeira página, `failure` não a recebeu, e `ready`
 * a tem, com quantas páginas já chegaram, o total do servidor e o que vem depois. Uma coluna
 * `ready` sem cenas é um fato (a etapa está vazia), e não uma falta.
 */
export type ColumnLoad =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'failure'; readonly message: string }
  | {
      readonly kind: 'ready';
      readonly pages: number;
      readonly total: TotalCount;
      readonly more: MoreScenes;
    };
