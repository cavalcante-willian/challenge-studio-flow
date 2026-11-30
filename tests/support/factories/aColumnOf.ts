import { type Column } from '@/domain/board/Column';
import { type StepId } from '@/domain/step/StepId';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

/** Uma coluna para os testes, com uma cena por par `[id, posição]`, na ordem dada. */
export const aColumnOf = (
  step: StepId,
  scenes: readonly (readonly [string, number])[],
): Column => ({
  step,
  scenes: scenes.map(([id, position]) =>
    aScene({ id: aSceneId(id), step, position: aPosition(position) }),
  ),
});
