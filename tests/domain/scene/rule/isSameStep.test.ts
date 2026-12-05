import { describe, expect, it } from 'vitest';

import { isSameStep } from '@/domain/scene/rule/isSameStep';
import { type StepId } from '@/domain/step/StepId';

import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();

describe('domain · scene · rule · isSameStep', () => {
  it.each([1, 2, 3, 4, 5])('atende o pedido que fica na etapa %i', (step) => {
    expect(isSameStep({ steps, from: step, to: step })).toBe(true);
  });

  it.each<[StepId, StepId]>([
    [1, 2],
    [2, 1],
    [3, 5],
  ])('não atende o pedido de %i para %i', (from, to) => {
    expect(isSameStep({ steps, from, to })).toBe(false);
  });
});
