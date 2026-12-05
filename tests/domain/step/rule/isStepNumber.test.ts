import { describe, expect, it } from 'vitest';

import { isStepNumber } from '@/domain/step/rule/isStepNumber';

describe('domain · step · rule · isStepNumber', () => {
  it.each([1, 2, 6, 100])('aceita o inteiro %i', (value) => {
    expect(isStepNumber(value)).toBe(true);
  });

  it.each([0, -3, 1.5, Number.NaN, Number.POSITIVE_INFINITY])('recusa %d', (value) => {
    expect(isStepNumber(value)).toBe(false);
  });
});
