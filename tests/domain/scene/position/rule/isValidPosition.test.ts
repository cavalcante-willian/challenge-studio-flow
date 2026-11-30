import { describe, expect, it } from 'vitest';

import { isValidPosition } from '@/domain/scene/position/rule/isValidPosition';

describe('domain · scene · position · rule · isValidPosition', () => {
  it.each([0, 1, 1024, Number.MAX_SAFE_INTEGER])('aceita %i', (value) => {
    expect(isValidPosition(value)).toBe(true);
  });

  it.each([-1, -1024])('recusa %i, negativo', (value) => {
    expect(isValidPosition(value)).toBe(false);
  });

  it.each([1.5, 0.25, 1024.001])('recusa %d, fracionário', (value) => {
    expect(isValidPosition(value)).toBe(false);
  });

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1])(
    'recusa %d, fora do alcance dos inteiros seguros',
    (value) => {
      expect(isValidPosition(value)).toBe(false);
    },
  );
});
