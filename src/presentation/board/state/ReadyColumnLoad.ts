import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/** A variante `ready` de `ColumnLoad`: a coluna que já tem a primeira página. */
export type ReadyColumnLoad = Extract<ColumnLoad, { readonly kind: 'ready' }>;
