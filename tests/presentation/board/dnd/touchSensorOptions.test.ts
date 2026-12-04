import { describe, expect, it } from 'vitest';

import { DRAG_ACTIVATION_DELAY_MS } from '@/presentation/board/dnd/DRAG_ACTIVATION_DELAY_MS';
import { DRAG_TOLERANCE_PX } from '@/presentation/board/dnd/DRAG_TOLERANCE_PX';
import { touchSensorOptions } from '@/presentation/board/dnd/touchSensorOptions';

describe('presentation · board · dnd · touchSensorOptions', () => {
  it('o sensor de toque espera e tolera o tremor, como as constantes dizem', () => {
    expect(touchSensorOptions).toEqual({
      activationConstraint: { delay: DRAG_ACTIVATION_DELAY_MS, tolerance: DRAG_TOLERANCE_PX },
    });
  });
});
