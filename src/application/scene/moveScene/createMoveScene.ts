import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type MoveSceneDeps } from '@/application/scene/moveScene/MoveSceneDeps';
import { sceneMoveRejected } from '@/application/scene/moveScene/sceneMoveRejected';
import { sceneMoved } from '@/application/scene/moveScene/sceneMoved';
import { newActionId } from '@/domain/action/newActionId';
import { chainResult } from '@/domain/result/chainResult';
import { chainResultAsync } from '@/domain/result/chainResultAsync';
import { placeScene } from '@/domain/scene/placeScene';

/** Monta o caso de uso `moveScene` com as portas de que ele precisa. */
export const createMoveScene =
  ({ saver, log, ids, instants }: MoveSceneDeps): MoveScene =>
  async ({ scene, target, steps }) => {
    const actionId = newActionId(ids);
    const result = await chainResultAsync(
      chainResult(target.placementFor(scene), (placement) =>
        placeScene(scene, placement, instants.now(), steps),
      ),
      (placed) => saver.savePlacement(placed, actionId),
    );
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (confirmed) => sceneMoved(log, actionId, scene, confirmed),
      (error) => sceneMoveRejected(log, actionId, scene, error),
    );
    return result;
  };
