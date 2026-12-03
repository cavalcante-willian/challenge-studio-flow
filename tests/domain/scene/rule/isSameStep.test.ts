import { describe, expect, it } from 'vitest';

import { isSameStep } from '@/domain/scene/rule/isSameStep';
import { type StepId } from '@/domain/step/StepId';
import { allStepIds } from '@/domain/step/allStepIds';

describe('domain · scene · rule · isSameStep', () => {
  it.each(allStepIds)('atende o pedido que fica na etapa %i', (step) => {
    expect(isSameStep({ from: step, to: step })).toBe(true);
  });

  it.each<[StepId, StepId]>([
    [1, 2],
    [2, 1],
    [3, 5],
  ])('não atende o pedido de %i para %i', (from, to) => {
    expect(isSameStep({ from, to })).toBe(false);
  });
});
