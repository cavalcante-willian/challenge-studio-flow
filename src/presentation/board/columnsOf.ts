import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { allStepIds } from '@/domain/step/allStepIds';
import { type ColumnView } from '@/presentation/board/ColumnView';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/**
 * As colunas do quadro como a tela as mostra, uma por etapa, na ordem do fluxo: as cenas são as do
 * que o servidor confirmou, com os movimentos pendentes por cima, e cada coluna sabe quais cenas
 * ainda esperam a confirmação.
 *
 * @param state - o estado da tela do quadro
 */
export const columnsOf = (state: BoardViewState): readonly ColumnView[] => {
  const board = displayedBoard(state.board);
  const pendingSceneIds = state.board.pending.map((move) => move.sceneId);
  return allStepIds.map((step) => ({
    step,
    scenes: board[step].scenes,
    load: state.loads[step],
    pendingSceneIds,
  }));
};
