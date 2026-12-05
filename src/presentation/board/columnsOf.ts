import { columnOf } from '@/domain/board/columnOf';
import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { type Step } from '@/domain/step/Step';
import { type ColumnView } from '@/presentation/board/ColumnView';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';

/**
 * As colunas do quadro como a tela as mostra, uma por etapa da produção, na ordem do fluxo: as
 * cenas são as do que o servidor confirmou, com os movimentos pendentes por cima, e cada
 * coluna sabe quais cenas ainda esperam a confirmação.
 *
 * @param state - o estado da tela do quadro
 * @param steps - as etapas da produção, na ordem do fluxo
 */
export const columnsOf = (state: BoardViewState, steps: readonly Step[]): readonly ColumnView[] => {
  const board = displayedBoard(state.board);
  const pendingSceneIds = state.board.pending.map((move) => move.sceneId);
  return steps.map(({ id, label }) => ({
    step: id,
    label,
    scenes: columnOf(board, id).scenes,
    load: columnLoadOf(state.loads, id),
    pendingSceneIds,
  }));
};
