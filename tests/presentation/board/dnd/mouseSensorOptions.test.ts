import { describe, expect, it } from 'vitest';

import { DRAG_DISTANCE_PX } from '@/presentation/board/dnd/DRAG_DISTANCE_PX';
import { mouseSensorOptions } from '@/presentation/board/dnd/mouseSensorOptions';

describe('presentation · board · dnd · mouseSensorOptions', () => {
  it('o sensor de mouse começa pela distância, sem espera nenhuma', () => {
    expect(mouseSensorOptions).toEqual({ activationConstraint: { distance: DRAG_DISTANCE_PX } });
  });
});
