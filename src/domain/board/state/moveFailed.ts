import { type BoardState } from '@/domain/board/state/BoardState';
import { type OperationId } from '@/domain/board/state/OperationId';
import { fromAbsence } from '@/domain/result/fromAbsence';

/**
 * O movimento `id` falhou: ele sai dos pendentes, e saem com ele os que a mesma cena fez depois,
 * porque o ponto de partida deles deixou de valer. Os movimentos de **outras** cenas ficam, e o
 * confirmado não muda. Um `id` que não é pendente não muda nada.
 */
export const moveFailed = (state: BoardState, id: OperationId): BoardState => {
  const failedAt = state.pending.findIndex((move) => move.id === id);
  return fromAbsence(state.pending[failedAt], () => state).resolve(
    (failed) => ({
      ...state,
      pending: state.pending.filter(
        (move, index) => move.sceneId !== failed.sceneId || index < failedAt,
      ),
    }),
    (unchanged) => unchanged,
  );
};
