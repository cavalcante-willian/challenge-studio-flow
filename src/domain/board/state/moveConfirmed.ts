import { insertScene } from '@/domain/board/insertScene';
import { removeScene } from '@/domain/board/removeScene';
import { type BoardState } from '@/domain/board/state/BoardState';
import { type OperationId } from '@/domain/board/state/OperationId';
import { type Scene } from '@/domain/scene/Scene';

/**
 * O servidor confirmou o movimento `id` e devolveu `scene`: o movimento deixa de ser pendente, e a
 * cena entra no confirmado **como o servidor a devolveu**, e não como foi enviada. Os outros
 * pendentes seguem por cima.
 */
export const moveConfirmed = (state: BoardState, id: OperationId, scene: Scene): BoardState => ({
  confirmed: insertScene(removeScene(state.confirmed, scene.id), scene),
  pending: state.pending.filter((move) => move.id !== id),
});
