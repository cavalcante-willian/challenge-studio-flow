import { type CreateScene } from '@/application/scene/createScene/CreateScene';
import { type CreateSceneDeps } from '@/application/scene/createScene/CreateSceneDeps';
import { sceneCreateRejected } from '@/application/scene/createScene/sceneCreateRejected';
import { sceneCreated } from '@/application/scene/createScene/sceneCreated';
import { newActionId } from '@/domain/action/newActionId';
import { endOfColumn } from '@/domain/board/placement/endOfColumn';
import { chainResult } from '@/domain/result/chainResult';
import { chainResultAsync } from '@/domain/result/chainResultAsync';
import { mapResult } from '@/domain/result/mapResult';
import { sceneFromDraft } from '@/domain/scene/draft/sceneFromDraft';
import { parseSceneId } from '@/domain/scene/id/parseSceneId';

/** Monta o caso de uso `createScene` com as portas de que ele precisa. */
export const createCreateScene =
  ({ creator, log, ids, instants }: CreateSceneDeps): CreateScene =>
  async ({ draft, productionId, column }) => {
    const actionId = newActionId(ids);
    const result = await chainResultAsync(
      chainResult(parseSceneId(ids.next()), (id) =>
        mapResult(endOfColumn(column), (position) =>
          sceneFromDraft(draft, productionId, column.step, id, position, instants.now()),
        ),
      ),
      (scene) => creator.saveNew(scene, actionId),
    );
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (confirmed) => sceneCreated(log, actionId, confirmed),
      (error) => sceneCreateRejected(log, actionId, error),
    );
    return result;
  };
