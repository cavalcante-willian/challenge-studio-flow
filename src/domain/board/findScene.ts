import { type Board } from '@/domain/board/Board';
import { type Scene } from '@/domain/scene/Scene';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { allStepIds } from '@/domain/step/allStepIds';

/**
 * A cena de `id` entre as que o quadro tem carregadas, ou `undefined` quando ela não está em
 * nenhuma coluna: uma cena de uma página que ainda não foi pedida não está no quadro.
 */
export const findScene = (board: Board, id: SceneId): Scene | undefined =>
  allStepIds.flatMap((step) => board[step].scenes).find((scene) => scene.id === id);
