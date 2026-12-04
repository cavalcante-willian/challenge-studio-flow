import { describe, expect, it } from 'vitest';

import { closedSelection } from '@/presentation/scene/dialog/closedSelection';

describe('presentation · scene · dialog · closedSelection', () => {
  it('quem não pediu nada não tem seleção: a ausência é um valor', () => {
    expect(closedSelection).toEqual({ kind: 'none' });
  });
});
