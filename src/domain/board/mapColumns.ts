import { type Board } from '@/domain/board/Board';
import { type Column } from '@/domain/board/Column';

/**
 * Devolve um quadro novo com `transform` aplicada a cada coluna, cada uma na sua etapa. É o único
 * lugar que monta um quadro a partir de outro, e por isso nenhuma etapa perde ou ganha coluna. O
 * quadro recebido nunca é alterado.
 */
export const mapColumns = (board: Board, transform: (column: Column) => Column): Board =>
  Object.fromEntries(
    Object.values(board).map((column) => {
      const transformed = transform(column);
      return [transformed.step, transformed];
    }),
  );
