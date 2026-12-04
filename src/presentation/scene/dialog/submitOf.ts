import { type Board } from '@/domain/board/Board';
import { matchKind } from '@/domain/match/matchKind';
import { type SceneDialogView } from '@/presentation/scene/dialog/SceneDialogView';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';
import { type SaveDeps } from '@/presentation/scene/save/SaveDeps';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';
import { saveNewScene } from '@/presentation/scene/save/saveNewScene';
import { saveResults } from '@/presentation/scene/save/saveResults';
import { saveSceneEdit } from '@/presentation/scene/save/saveSceneEdit';

/**
 * Envia o formulário do que o diálogo mostra: edita a cena aberta, ou cria a nova. Com o diálogo
 * fechado não há o que enviar.
 *
 * @param view - o que o diálogo mostra
 * @param deps - os casos de uso e onde contar o que o servidor confirmou
 * @param board - o quadro como a tela o mostra
 * @param values - o que a pessoa digitou
 */
export const submitOf = (
  view: SceneDialogView,
  deps: SaveDeps,
  board: Board,
  values: SceneFormValues,
): Promise<SaveOutcome> =>
  matchKind<SceneDialogView, Promise<SaveOutcome>>(view, {
    closed: () => Promise.resolve(saveResults.saved),
    editing: ({ scene }) => saveSceneEdit(deps, board, scene, values),
    creating: () => saveNewScene(deps, board, values),
  });
