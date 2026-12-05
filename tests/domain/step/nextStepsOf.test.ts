import { describe, expect, it } from 'vitest';

import { nextStepsOf } from '@/domain/step/nextStepsOf';

import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();

describe('domain · step · nextStepsOf', () => {
  it('leva cada etapa só à seguinte, e a última a nenhuma', () => {
    expect(steps.map(({ id }) => nextStepsOf(steps, id))).toEqual([[2], [3], [4], [5], []]);
  });

  it('a seguinte é a da lista, e não o id seguinte', () => {
    const shuffled = [
      { id: 30, label: 'A', description: '' },
      { id: 10, label: 'B', description: '' },
      { id: 20, label: 'C', description: '' },
    ];
    expect(shuffled.map(({ id }) => nextStepsOf(shuffled, id))).toEqual([[10], [20], []]);
  });

  it('uma etapa que a produção não tem não tem seguinte, nem a primeira', () => {
    expect([nextStepsOf(steps, 9), nextStepsOf(steps, 0)]).toEqual([[], []]);
  });

  it('numa produção de uma etapa só, nenhuma tem seguinte', () => {
    expect(nextStepsOf(steps.slice(0, 1), 1)).toEqual([]);
  });
});
