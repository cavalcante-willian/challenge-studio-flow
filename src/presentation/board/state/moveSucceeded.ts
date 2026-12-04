import { type OperationId } from '@/domain/board/state/OperationId';
import { moveConfirmed } from '@/domain/board/state/moveConfirmed';
import { type Scene } from '@/domain/scene/Scene';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/**
 * O servidor confirmou o movimento: o pendente sai, e a cena que o servidor devolveu passa a ser a
 * confirmada, e não a que se enviou.
 */
export const moveSucceeded = (
  state: BoardViewState,
  id: OperationId,
  scene: Scene,
): BoardViewState => ({ ...state, board: moveConfirmed(state.board, id, scene) });
