import { type Board } from '@/domain/board/Board';
import { type Column } from '@/domain/board/Column';
import { mapColumns } from '@/domain/board/mapColumns';

/** O quadro com a coluna da etapa de `column` trocada por ela; as outras ficam como estão. */
export const replaceColumn = (board: Board, column: Column): Board =>
  mapColumns(board, (existing) => (existing.step === column.step ? column : existing));
