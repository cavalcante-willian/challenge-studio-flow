import { type BoardState } from '@/domain/board/state/BoardState';
import { type SceneId } from '@/domain/scene/id/SceneId';

/** A cena tem um movimento que o servidor ainda não confirmou: a tela a marca como pendente. */
export const isPendingScene = (state: BoardState, id: SceneId): boolean =>
  state.pending.some((move) => move.sceneId === id);
