import { describe, expect, it } from 'vitest';

import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';
import { positionBetween } from '@/domain/scene/position/positionBetween';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · position · positionBetween', () => {
  it.each([
    [0, 2048, 1024],
    [1024, 3072, 2048],
    [1024, 1026, 1025],
    [1024, 2049, 1536],
  ])('entre %i e %i fica %i, arredondando para baixo', (lower, upper, expected) => {
    expect(outcomeOf(positionBetween({ lower, upper }))).toEqual({ value: expected });
  });

  it.each([
    [1024, 1025],
    [1024, 1024],
    [3000, 1000],
  ])('recusa com NoRoomForPosition entre %i e %i', (lower, upper) => {
    expect(outcomeOf(positionBetween({ lower, upper }))).toEqual({
      error: noRoomForPositionError(),
    });
  });

  it('recusa com InvalidPosition quando o meio não é uma posição válida', () => {
    expect(outcomeOf(positionBetween({ lower: -10, upper: -2 }))).toEqual({
      error: invalidPositionError(),
    });
  });
});
