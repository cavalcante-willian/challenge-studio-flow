import { type Board } from '@/domain/board/Board';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type Step } from '@/domain/step/Step';
import { type MoveIntent } from '@/presentation/board/dnd/MoveIntent';
import { type NoMove } from '@/presentation/board/dnd/NoMove';
import { activeSceneOf } from '@/presentation/board/dnd/activeSceneOf';
import { moveIntentFor } from '@/presentation/board/dnd/moveIntentFor';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';
import { requireOtherTarget } from '@/presentation/board/dnd/requireOtherTarget';
import { toDropTarget } from '@/presentation/board/dnd/toDropTarget';

/**
 * O que soltar a cena `activeId` sobre `overId` quer dizer: o movimento, com o alvo e o lugar que
 * ele dá à cena, ou `NoMove`. Só é movimento quando a cena e o alvo existem, a cena não foi solta
 * sobre ela mesma, há lugar para ela e a regra do fluxo permite, que é a mesma etapa ou a seguinte.
 * O que a regra recusa nem chega a ser pedido ao servidor.
 *
 * @param board - o quadro como a tela o mostra, com os movimentos pendentes
 * @param steps - as etapas da produção, na ordem do fluxo
 * @param activeId - o identificador da cena arrastada
 * @param overId - o identificador do alvo
 */
export const moveIntentOf = (
  board: Board,
  steps: readonly Step[],
  activeId: string,
  overId: string,
): Result<MoveIntent, NoMove> =>
  chainResult(requireOtherTarget(activeId, overId), () =>
    chainResult(activeSceneOf(board, activeId), (scene) =>
      chainResult(
        mapError(toDropTarget(board, overId), () => nothingToMove),
        (target) => moveIntentFor(scene, target, steps),
      ),
    ),
  );
