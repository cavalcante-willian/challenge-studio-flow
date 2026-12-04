import { describe, expect, it } from 'vitest';

import { DRAG_ACTIVATION_DELAY_MS } from '@/presentation/board/dnd/DRAG_ACTIVATION_DELAY_MS';

describe('presentation · board · dnd · DRAG_ACTIVATION_DELAY_MS', () => {
  it('o arrastar do ponteiro só começa depois de 200 ms', () => {
    expect(DRAG_ACTIVATION_DELAY_MS).toBe(200);
  });
});
