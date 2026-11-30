import { describe, expect, it } from 'vitest';

import { hasRoomBetween } from '@/domain/scene/position/rule/hasRoomBetween';

describe('domain · scene · position · rule · hasRoomBetween', () => {
  it.each([
    [0, 2],
    [1024, 2048],
    [5, 1000],
  ])('há espaço entre %i e %i', (lower, upper) => {
    expect(hasRoomBetween({ lower, upper })).toBe(true);
  });

  it.each([
    [1024, 1025],
    [1024, 1024],
    [2048, 1024],
  ])('não há espaço entre %i e %i', (lower, upper) => {
    expect(hasRoomBetween({ lower, upper })).toBe(false);
  });
});
