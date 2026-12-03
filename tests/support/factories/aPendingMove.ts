import { type PendingMove } from '@/domain/board/state/PendingMove';
import { type StepId } from '@/domain/step/StepId';
import { makeBrand } from '@/domain/value/makeBrand';

import { aPosition } from '@tests/support/factories/aPosition';
import { aSceneId } from '@tests/support/factories/aSceneId';

interface PendingMoveSpec {
  readonly id: string;
  readonly sceneId: string;
  readonly step: StepId;
  readonly position: number;
}

/** Um movimento pendente para os testes: a operação `id` leva a cena `sceneId` ao lugar dado. */
export const aPendingMove = ({ id, sceneId, step, position }: PendingMoveSpec): PendingMove => ({
  id: makeBrand<string, 'OperationId'>(id),
  sceneId: aSceneId(sceneId),
  placement: { step, position: aPosition(position) },
});
