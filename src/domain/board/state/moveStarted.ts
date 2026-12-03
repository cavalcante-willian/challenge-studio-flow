import { type BoardState } from '@/domain/board/state/BoardState';
import { type PendingMove } from '@/domain/board/state/PendingMove';

/** A pessoa fez um movimento: ele entra no fim dos pendentes, e o confirmado não muda. */
export const moveStarted = (state: BoardState, move: PendingMove): BoardState => ({
  ...state,
  pending: [...state.pending, move],
});
