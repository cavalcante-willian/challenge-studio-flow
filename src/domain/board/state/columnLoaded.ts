import { type Column } from '@/domain/board/Column';
import { replaceColumn } from '@/domain/board/replaceColumn';
import { type BoardState } from '@/domain/board/state/BoardState';

/**
 * Uma coluna chegou do servidor, na primeira carga ou numa recarga depois de uma falha: ela passa a
 * ser o confirmado daquela etapa. Os movimentos pendentes não mudam, e seguem por cima do que
 * chegou.
 */
export const columnLoaded = (state: BoardState, column: Column): BoardState => ({
  ...state,
  confirmed: replaceColumn(state.confirmed, column),
});
