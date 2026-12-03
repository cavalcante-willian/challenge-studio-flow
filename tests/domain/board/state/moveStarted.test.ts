import { describe, expect, it } from 'vitest';

import { emptyBoardState } from '@/domain/board/state/emptyBoardState';
import { moveStarted } from '@/domain/board/state/moveStarted';

import { aPendingMove } from '@tests/support/factories/aPendingMove';

const first = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });
const second = aPendingMove({ id: 'm2', sceneId: 'b', step: 2, position: 2048 });

describe('domain · board · state · moveStarted', () => {
  it('põe o movimento no fim dos pendentes, na ordem em que a pessoa os fez', () => {
    const state = moveStarted(moveStarted(emptyBoardState, first), second);
    expect(state.pending).toEqual([first, second]);
  });

  it('não muda o confirmado', () => {
    expect(moveStarted(emptyBoardState, first).confirmed).toBe(emptyBoardState.confirmed);
  });

  it('não altera o estado recebido', () => {
    moveStarted(emptyBoardState, first);
    expect(emptyBoardState.pending).toEqual([]);
  });
});
