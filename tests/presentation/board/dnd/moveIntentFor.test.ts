import { describe, expect, it } from 'vitest';

import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { failure } from '@/domain/result/failure';
import { moveIntentFor } from '@/presentation/board/dnd/moveIntentFor';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { aSteps } from '@tests/support/factories/aSteps';
import { outcomeOf } from '@tests/support/outcomeOf';

const steps = aSteps();
const moving = aScene({ step: 1 });

const placementTo = (step: 1 | 2 | 3) => {
  const outcome = outcomeOf(moveIntentFor(moving, columnDropTarget(aColumnOf(step, [])), steps));
  return 'value' in outcome ? outcome.value.placement.step : outcome;
};

describe('presentation · board · dnd · moveIntentFor', () => {
  it('a etapa seguinte é um movimento, com o lugar que o alvo dá à cena', () => {
    const outcome = outcomeOf(moveIntentFor(moving, columnDropTarget(aColumnOf(2, [])), steps));
    expect('value' in outcome && outcome.value.placement).toEqual({ step: 2, position: 1024 });
  });

  it('a mesma etapa também é um movimento: é reordenar', () => {
    expect(placementTo(1)).toBe(1);
  });

  it('pular uma etapa não é um movimento, e nem chega a ser pedido', () => {
    expect(placementTo(3)).toEqual({ error: nothingToMove });
  });

  it('um alvo sem lugar para a cena não é um movimento, e nem chega a ser pedido', () => {
    const full = { placementFor: () => failure(noRoomForPositionError()) };
    expect(outcomeOf(moveIntentFor(moving, full, steps))).toEqual({ error: nothingToMove });
  });

  it('o movimento leva a cena e o alvo que recebeu', () => {
    const target = columnDropTarget(aColumnOf(2, []));
    const outcome = outcomeOf(moveIntentFor(moving, target, steps));
    expect('value' in outcome && [outcome.value.scene, outcome.value.target]).toEqual([
      moving,
      target,
    ]);
  });
});
