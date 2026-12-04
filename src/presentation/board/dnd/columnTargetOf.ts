import { type Board } from '@/domain/board/Board';
import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { type Result } from '@/domain/result/Result';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { mapResult } from '@/domain/result/mapResult';
import { allStepIds } from '@/domain/step/allStepIds';
import { type NoDropTarget } from '@/presentation/board/dnd/NoDropTarget';
import { columnDropId } from '@/presentation/board/dnd/columnDropId';
import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

/**
 * O alvo de uma coluna, se o identificador é o dela: soltar sobre a coluna leva a cena ao fim dela.
 *
 * @param board - o quadro como a tela o mostra
 * @param overId - o identificador do alvo
 */
export const columnTargetOf = (board: Board, overId: string): Result<DropTarget, NoDropTarget> =>
  mapResult(
    fromAbsence(
      allStepIds.find((step) => columnDropId(step) === overId),
      () => unknownDropTarget,
    ),
    (step) => columnDropTarget(board[step]),
  );
