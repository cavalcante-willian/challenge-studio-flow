import { describe, expect, it } from 'vitest';

import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

describe('presentation · board · dnd · nothingToMove', () => {
  it('é a ausência de movimento, de kind no-move', () => {
    expect(nothingToMove).toEqual({ kind: 'no-move' });
  });
});
