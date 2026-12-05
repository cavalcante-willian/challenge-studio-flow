import { type Board } from '@/domain/board/Board';
import { columnOf } from '@/domain/board/columnOf';
import { findScene } from '@/domain/board/findScene';
import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { sceneDropTarget } from '@/domain/board/placement/sceneDropTarget';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { mapError } from '@/domain/result/mapError';
import { mapResult } from '@/domain/result/mapResult';
import { parseSceneId } from '@/domain/scene/id/parseSceneId';
import { type NoDropTarget } from '@/presentation/board/dnd/NoDropTarget';
import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

/**
 * O alvo de uma cena, se o identificador é o dela: soltar sobre a cena põe a outra no lugar dela.
 *
 * @param board - o quadro como a tela o mostra
 * @param overId - o identificador do alvo
 */
export const sceneTargetOf = (board: Board, overId: string): Result<DropTarget, NoDropTarget> =>
  chainResult(
    mapError(parseSceneId(overId), () => unknownDropTarget),
    (id) =>
      mapResult(
        fromAbsence(findScene(board, id), () => unknownDropTarget),
        (under) => sceneDropTarget(columnOf(board, under.step), under),
      ),
  );
