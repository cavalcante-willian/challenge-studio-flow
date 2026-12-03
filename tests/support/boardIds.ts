import { type Board } from '@/domain/board/Board';
import { allStepIds } from '@/domain/step/allStepIds';

/** Os ids das cenas de cada coluna, na ordem delas: o que o teste compara de um quadro. */
export const boardIds = (board: Board): Record<string, string[]> =>
  Object.fromEntries(allStepIds.map((step) => [step, board[step].scenes.map(({ id }) => id)]));
