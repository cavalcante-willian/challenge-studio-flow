import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type Scene } from '@/domain/scene/Scene';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';
import { isAllowedMove } from '@/domain/scene/rule/isAllowedMove';
import { type MoveIntent } from '@/presentation/board/dnd/MoveIntent';
import { type NoMove } from '@/presentation/board/dnd/NoMove';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

/**
 * O movimento de uma cena para um alvo, se o alvo tem lugar para ela e a regra do fluxo permite,
 * que é ficar na mesma etapa ou ir para a seguinte.
 *
 * @param scene - a cena arrastada
 * @param target - o alvo da soltura
 */
export const moveIntentFor = (scene: Scene, target: DropTarget): Result<MoveIntent, NoMove> =>
  chainResult(
    mapError(target.placementFor(scene), () => nothingToMove),
    (placement) =>
      mapResult(
        requireThat<MoveRequest, NoMove>(
          isAllowedMove,
          () => nothingToMove,
        )({
          from: scene.step,
          to: placement.step,
        }),
        () => ({ scene, target, placement }),
      ),
  );
