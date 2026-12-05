import { type Placement } from '@/domain/board/placement/Placement';
import { type InvalidTransition } from '@/domain/errors/ruleViolation/InvalidTransition';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { requireValidMove } from '@/domain/scene/rule/requireValidMove';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { type Step } from '@/domain/step/Step';
import { type Instant } from '@/domain/time/instant/Instant';

/**
 * A única forma de mudar a etapa ou a posição de uma cena: devolve a cena no lugar `placement` se
 * a etapa é a mesma (reordenar) ou a seguinte (avançar), ou o `InvalidTransition` se não é. Mover
 * é uma atualização: a cena devolvida leva `at` como `updatedAt`, e o `createdAt` não muda. A cena
 * recebida nunca é alterada. A etapa seguinte é a da lista de etapas da produção da cena.
 */
export const placeScene = (
  scene: Scene,
  placement: Placement,
  at: Instant,
  steps: readonly Step[],
): Result<Scene, InvalidTransition> =>
  mapResult(requireValidMove({ steps, from: scene.step, to: placement.step }), () => ({
    ...scene,
    ...placement,
    updatedAt: recordedStamp(at),
  }));
