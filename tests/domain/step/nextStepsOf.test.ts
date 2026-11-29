import { describe, expect, it } from 'vitest';

import { nextStepsOf } from '@/domain/step/nextStepsOf';
import { stepIds } from '@/domain/step/stepIds';

describe('domain · step · nextStepsOf', () => {
  it('tem uma entrada para cada etapa', () => {
    expect(Object.keys(nextStepsOf).map(Number)).toEqual([...stepIds]);
  });

  it('leva cada etapa só à seguinte', () => {
    expect(nextStepsOf).toEqual({ 1: [2], 2: [3], 3: [4], 4: [5], 5: [] });
  });

  it('só aponta para etapas que existem', () => {
    const targets = Object.values(nextStepsOf).flat();
    expect(targets.every((target) => stepIds.includes(target))).toBe(true);
  });
});
