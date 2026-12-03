import { type Board } from '@/domain/board/Board';
import { type Column } from '@/domain/board/Column';

/**
 * Devolve um quadro novo com `transform` aplicada a cada coluna, na ordem das etapas. É o único
 * lugar que monta um quadro a partir de outro, e por isso nenhuma etapa fica sem coluna. O quadro
 * recebido nunca é alterado.
 */
export const mapColumns = (board: Board, transform: (column: Column) => Column): Board => ({
  1: transform(board[1]),
  2: transform(board[2]),
  3: transform(board[3]),
  4: transform(board[4]),
  5: transform(board[5]),
});
