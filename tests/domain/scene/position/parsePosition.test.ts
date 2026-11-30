import { describe, expect, it } from 'vitest';

import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';
import { parsePosition } from '@/domain/scene/position/parsePosition';

const outcomeOf = (value: number): unknown =>
  parsePosition(value).resolve<unknown>(
    (position) => ({ position }),
    (error) => ({ error }),
  );

describe('domain · scene · position · parsePosition', () => {
  it.each([0, 1024, 3072])('lê %i como a própria posição', (value) => {
    expect(outcomeOf(value)).toEqual({ position: value });
  });

  it.each([-1, 1.5, Number.NaN])('recusa %d com InvalidPosition', (value) => {
    expect(outcomeOf(value)).toEqual({ error: invalidPositionError() });
  });
});
