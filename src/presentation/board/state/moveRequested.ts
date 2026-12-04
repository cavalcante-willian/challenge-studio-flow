import { type PendingMove } from '@/domain/board/state/PendingMove';
import { moveStarted } from '@/domain/board/state/moveStarted';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/**
 * A pessoa soltou uma cena num lugar permitido: o movimento entra nos pendentes, e a tela já mostra
 * a cena no lugar novo, marcada como pendente. O aviso da falha anterior sai, porque a pessoa já
 * seguiu adiante.
 */
export const moveRequested = (state: BoardViewState, move: PendingMove): BoardViewState => ({
  ...state,
  board: moveStarted(state.board, move),
  notice: [],
});
