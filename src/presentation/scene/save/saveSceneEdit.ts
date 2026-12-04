import { type Board } from '@/domain/board/Board';
import { type Scene } from '@/domain/scene/Scene';
import { readSceneChanges } from '@/domain/scene/edit/readSceneChanges';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';
import { type SaveDeps } from '@/presentation/scene/save/SaveDeps';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';
import { changesInputOf } from '@/presentation/scene/save/changesInputOf';
import { saveResults } from '@/presentation/scene/save/saveResults';
import { updateThenMove } from '@/presentation/scene/save/updateThenMove';

/**
 * Envia o formulário de uma cena que já existe. O domínio lê só os campos que a pessoa mudou e
 * recusa os que não servem, todos de uma vez, e nada é pedido ao servidor. Com os campos aceitos,
 * a edição é gravada e depois a cena é movida, se a etapa mudou. Editar não é mostrado antes da
 * confirmação. Nunca rejeita.
 *
 * @param deps - os casos de uso e onde contar o que o servidor confirmou
 * @param board - o quadro como a tela o mostra
 * @param scene - a cena aberta
 * @param values - o que a pessoa digitou
 */
export const saveSceneEdit = (
  deps: SaveDeps,
  board: Board,
  scene: Scene,
  values: SceneFormValues,
): Promise<SaveOutcome> =>
  readSceneChanges(changesInputOf(scene, values)).resolve(
    (changes) => updateThenMove(deps, board, scene, values.step, changes),
    (invalid) => Promise.resolve(saveResults.invalid(invalid)),
  );
