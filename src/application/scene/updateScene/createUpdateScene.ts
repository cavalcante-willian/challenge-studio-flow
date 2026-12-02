import { type UpdateScene } from '@/application/scene/updateScene/UpdateScene';
import { type UpdateSceneDeps } from '@/application/scene/updateScene/UpdateSceneDeps';
import { sceneUpdateRejected } from '@/application/scene/updateScene/sceneUpdateRejected';
import { sceneUpdated } from '@/application/scene/updateScene/sceneUpdated';
import { newActionId } from '@/domain/action/newActionId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';
import { editScene } from '@/domain/scene/edit/editScene';
import { hasChanges } from '@/domain/scene/edit/rule/hasChanges';

/** Monta o caso de uso `updateScene` com as portas de que ele precisa. */
export const createUpdateScene =
  ({ saver, log, ids, instants }: UpdateSceneDeps): UpdateScene =>
  async ({ scene, changes }) => {
    // Uma edição sem campo nenhum não tem o que gravar nem o que carimbar
    if (!hasChanges(changes)) return success<Scene, SceneGatewayError>(scene);
    const actionId = newActionId(ids);
    const result = await saver.saveEdit(
      editScene(scene, changes, instants.now()),
      changes,
      actionId,
    );
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (confirmed) => sceneUpdated(log, actionId, confirmed, changes),
      (error) => sceneUpdateRejected(log, actionId, scene, changes, error),
    );
    return result;
  };
