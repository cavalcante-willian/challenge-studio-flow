import { describe, expect, it } from 'vitest';

import { DRAG_DISTANCE_PX } from '@/presentation/board/dnd/DRAG_DISTANCE_PX';

describe('presentation · board · dnd · DRAG_DISTANCE_PX', () => {
  it('o mouse começa a arrastar depois de andar 5 px', () => {
    expect(DRAG_DISTANCE_PX).toBe(5);
  });
});
