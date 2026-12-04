import { describe, expect, it } from 'vitest';

import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

describe('presentation · board · dnd · unknownDropTarget', () => {
  it('é a ausência de alvo, de kind no-drop-target', () => {
    expect(unknownDropTarget).toEqual({ kind: 'no-drop-target' });
  });
});
