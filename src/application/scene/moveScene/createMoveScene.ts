import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type MoveSceneDeps } from '@/application/scene/moveScene/MoveSceneDeps';
import { chainResult } from '@/domain/result/chainResult';
import { chainResultAsync } from '@/domain/result/chainResultAsync';
import { placeScene } from '@/domain/scene/placeScene';

/** Monta o caso de uso `moveScene` com as portas de que ele precisa. */
export const createMoveScene =
  ({ saver }: MoveSceneDeps): MoveScene =>
  ({ scene, target }) =>
    chainResultAsync(
      chainResult(target.placementFor(scene), (placement) => placeScene(scene, placement)),
      (placed) => saver.savePlacement(placed),
    );
