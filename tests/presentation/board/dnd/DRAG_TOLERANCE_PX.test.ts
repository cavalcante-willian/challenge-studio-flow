import { describe, expect, it } from 'vitest';

import { DRAG_TOLERANCE_PX } from '@/presentation/board/dnd/DRAG_TOLERANCE_PX';

describe('presentation · board · dnd · DRAG_TOLERANCE_PX', () => {
  it('o ponteiro tolera 5 px de tremor durante a espera', () => {
    expect(DRAG_TOLERANCE_PX).toBe(5);
  });
});
