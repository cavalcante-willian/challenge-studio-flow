import { newOperationId } from '@/domain/board/state/newOperationId';
import { type DropSceneDeps } from '@/presentation/board/DropSceneDeps';
import { type MoveIntent } from '@/presentation/board/dnd/MoveIntent';

/**
 * Faz um movimento já conferido: a tela o mostra na hora, como pendente, e o caso de uso o grava.
 * Quando o servidor confirma, o pendente vira o que ele devolveu. Quando a gravação falha, o
 * pendente sai, a mensagem do erro vira o aviso e as colunas de origem e de destino são
 * recarregadas, porque o servidor é a verdade.
 *
 * @param deps - o caso de uso, os identificadores e por onde contar o resultado
 * @param intent - o movimento: a cena, o alvo e o lugar
 */
export const runMove = async (
  { moveScene, steps, ids, dispatch, reload }: DropSceneDeps,
  { scene, target, placement }: MoveIntent,
): Promise<void> => {
  const id = newOperationId(ids);
  dispatch({ kind: 'moveRequested', move: { id, sceneId: scene.id, placement } });
  (await moveScene({ scene, target, steps })).resolve(
    (confirmed) => dispatch({ kind: 'moveSucceeded', id, scene: confirmed }),
    ({ message }) => {
      dispatch({ kind: 'moveRefused', id, message });
      for (const step of new Set([scene.step, placement.step])) reload(step);
    },
  );
};
