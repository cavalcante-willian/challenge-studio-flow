import { describe, expect, it } from 'vitest';

import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { withLoad } from '@/presentation/board/state/withLoad';

import { aBoardViewState } from '@tests/support/factories/aBoardViewState';

describe('presentation · board · state · withLoad', () => {
  it('troca o carregamento da coluna e deixa o das outras', () => {
    const state = withLoad(aBoardViewState(), 3, { kind: 'loading' });
    expect([1, 2, 3, 4, 5].map((step) => columnLoadOf(state.loads, step).kind)).toEqual([
      'idle',
      'idle',
      'loading',
      'idle',
      'idle',
    ]);
  });

  it('não muda o quadro nem o estado recebido', () => {
    const original = aBoardViewState();
    const state = withLoad(original, 1, { kind: 'loading' });
    expect(state.board).toBe(original.board);
    expect(columnLoadOf(original.loads, 1).kind).toBe('idle');
  });
});
