import { type Board } from '@/domain/board/Board';
import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { type Result } from '@/domain/result/Result';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { mapResult } from '@/domain/result/mapResult';
import { type NoDropTarget } from '@/presentation/board/dnd/NoDropTarget';
import { columnDropId } from '@/presentation/board/dnd/columnDropId';
import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

/**
 * O alvo de soltura que uma coluna do quadro é, se o identificador é o de uma delas. O alvo é a
 * própria coluna, e por isso a coluna nunca falta.
 *
 * @param board - o quadro, que sabe quais colunas existem
 * @param overId - o identificador sobre o qual a cena foi solta
 */
export const columnTargetOf = (board: Board, overId: string): Result<DropTarget, NoDropTarget> =>
  mapResult(
    fromAbsence(
      Object.values(board).find((column) => columnDropId(column.step) === overId),
      () => unknownDropTarget,
    ),
    columnDropTarget,
  );
