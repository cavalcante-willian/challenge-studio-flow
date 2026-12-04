import { type Board } from '@/domain/board/Board';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { hasChanges } from '@/domain/scene/edit/rule/hasChanges';
import { type SaveDeps } from '@/presentation/scene/save/SaveDeps';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';
import { moveStep } from '@/presentation/scene/save/moveStep';
import { saveResults } from '@/presentation/scene/save/saveResults';

/**
 * Grava a edição e depois move a cena, nessa ordem, e cada falha é mostrada à parte: se editar
 * falha, a cena não é movida, e se editar dá certo e mover falha, a edição já gravada fica
 * contada ao quadro, e só a mensagem do movimento aparece. Sem campo mudado, não há edição a pedir.
 *
 * @param deps - os casos de uso e onde contar o que o servidor confirmou
 * @param board - o quadro como a tela o mostra
 * @param scene - a cena aberta
 * @param step - a etapa escolhida, como texto
 * @param changes - os campos de texto que a pessoa mudou, já lidos pelo domínio
 */
export const updateThenMove = async (
  deps: SaveDeps,
  board: Board,
  scene: Scene,
  step: string,
  changes: SceneChanges,
): Promise<SaveOutcome> =>
  (
    await (hasChanges(changes)
      ? deps.updateScene({ scene, changes })
      : Promise.resolve(success<Scene, SceneGatewayError>(scene)))
  ).resolve(
    (updated) => {
      deps.saved(updated);
      return moveStep(deps, board, updated, step);
    },
    (error) => Promise.resolve(saveResults.failed(error)),
  );
