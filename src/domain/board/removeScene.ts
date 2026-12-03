import { type Board } from '@/domain/board/Board';
import { mapColumns } from '@/domain/board/mapColumns';
import { type SceneId } from '@/domain/scene/id/SceneId';

/** O quadro sem a cena de `id`, em qualquer coluna em que ela esteja; sem ela, é o mesmo quadro. */
export const removeScene = (board: Board, id: SceneId): Board =>
  mapColumns(board, (column) => ({
    ...column,
    scenes: column.scenes.filter((scene) => scene.id !== id),
  }));
