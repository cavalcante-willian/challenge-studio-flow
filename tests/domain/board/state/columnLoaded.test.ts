import { describe, expect, it } from 'vitest';

import { columnLoaded } from '@/domain/board/state/columnLoaded';
import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { emptyBoardState } from '@/domain/board/state/emptyBoardState';

import { boardIds } from '@tests/support/boardIds';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';

describe('domain · board · state · columnLoaded', () => {
  it('a coluna que chegou passa a ser o confirmado daquela etapa', () => {
    const state = columnLoaded(emptyBoardState, aColumnOf(2, [['a', 1024]]));
    expect(boardIds(state.confirmed)).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
  });

  it('uma recarga troca a coluna: a cena que o servidor já não tem some do confirmado', () => {
    const loaded = columnLoaded(emptyBoardState, aColumnOf(2, [['a', 1024]]));
    const reloaded = columnLoaded(loaded, aColumnOf(2, [['b', 1024]]));
    expect(boardIds(reloaded.confirmed)[2]).toEqual(['b']);
  });

  it('os movimentos pendentes não mudam, e seguem por cima do que chegou', () => {
    const move = aPendingMove({ id: 'm1', sceneId: 'a', step: 3, position: 1024 });
    const state = columnLoaded(
      { ...emptyBoardState, pending: [move] },
      aColumnOf(2, [['a', 1024]]),
    );
    expect(state.pending).toEqual([move]);
    expect(boardIds(displayedBoard(state))).toEqual({ 1: [], 2: [], 3: ['a'], 4: [], 5: [] });
  });
});
