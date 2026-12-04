import { describe, expect, it } from 'vitest';

import { DRAG_ACTIVATION_DELAY_MS } from '@/presentation/board/dnd/DRAG_ACTIVATION_DELAY_MS';
import { DRAG_TOLERANCE_PX } from '@/presentation/board/dnd/DRAG_TOLERANCE_PX';
import { pointerSensorOptions } from '@/presentation/board/dnd/pointerSensorOptions';

describe('presentation · board · dnd · pointerSensorOptions', () => {
  it('o sensor de ponteiro espera e tolera o tremor, como as constantes dizem', () => {
    expect(pointerSensorOptions).toEqual({
      activationConstraint: { delay: DRAG_ACTIVATION_DELAY_MS, tolerance: DRAG_TOLERANCE_PX },
    });
  });
});
