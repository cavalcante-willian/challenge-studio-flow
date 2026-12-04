import { type Board } from '@/domain/board/Board';
import { findScene } from '@/domain/board/findScene';
import { matchKind } from '@/domain/match/matchKind';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { type SceneDialogView } from '@/presentation/scene/dialog/SceneDialogView';
import { type SceneSelection } from '@/presentation/scene/dialog/SceneSelection';

/**
 * O que o diálogo mostra para a seleção, olhando o quadro de agora. Uma cena escolhida que o quadro
 * já não tem, por exemplo depois de uma recarga, deixa o diálogo fechado, e não mostra uma cópia
 * velha dela.
 *
 * @param selection - o que a pessoa pediu para abrir
 * @param board - o quadro como a tela o mostra
 */
export const sceneDialogViewOf = (selection: SceneSelection, board: Board): SceneDialogView => {
  const closed: SceneDialogView = { kind: 'closed' };
  return matchKind<SceneSelection, SceneDialogView>(selection, {
    none: () => closed,
    existing: ({ sceneId }) =>
      fromAbsence(findScene(board, sceneId), () => closed).resolve<SceneDialogView>(
        (scene) => ({ kind: 'editing', scene }),
        (absent) => absent,
      ),
    creating: () => ({ kind: 'creating' }),
  });
};
