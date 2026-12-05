import { describe, expect, it } from 'vitest';

import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';

describe('presentation · board · state · columnLoadOf', () => {
  it('é o carregamento da etapa', () => {
    expect(columnLoadOf({ 1: { kind: 'idle' }, 2: { kind: 'loading' } }, 2)).toEqual({
      kind: 'loading',
    });
  });

  it('uma etapa que o quadro não conhece está parada, e não quebra', () => {
    expect(columnLoadOf({ 1: { kind: 'loading' } }, 7)).toEqual({ kind: 'idle' });
  });
});
