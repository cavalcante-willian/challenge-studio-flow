import { type Board } from '@/domain/board/Board';

/**
 * Os ids das cenas de cada coluna de um quadro, por etapa, como o teste os compara: `{ 1: ['a'],
 * 2: [] }`. Só as colunas que o quadro tem.
 */
export const boardIds = (board: Board): Record<string, string[]> =>
  Object.fromEntries(
    Object.values(board).map((column) => [column.step, column.scenes.map(({ id }) => id)]),
  );
