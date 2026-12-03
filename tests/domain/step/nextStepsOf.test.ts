import { describe, expect, it } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';
import { nextStepsOf } from '@/domain/step/nextStepsOf';

describe('domain · step · nextStepsOf', () => {
  it('tem uma entrada para cada etapa', () => {
    expect(Object.keys(nextStepsOf).map(Number)).toEqual([...allStepIds]);
  });

  it('leva cada etapa só à seguinte', () => {
    expect(nextStepsOf).toEqual({ 1: [2], 2: [3], 3: [4], 4: [5], 5: [] });
  });

  it('só aponta para etapas que existem', () => {
    const targets = Object.values(nextStepsOf).flat();
    expect(targets.every((target) => allStepIds.includes(target))).toBe(true);
  });
});
