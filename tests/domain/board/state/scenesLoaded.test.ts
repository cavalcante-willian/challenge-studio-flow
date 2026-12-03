import { describe, expect, it } from 'vitest';

import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { emptyBoardState } from '@/domain/board/state/emptyBoardState';
import { scenesLoaded } from '@/domain/board/state/scenesLoaded';

import { boardIds } from '@tests/support/boardIds';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

describe('domain · board · state · scenesLoaded', () => {
  it('as cenas que chegaram se juntam ao confirmado, sem trocar a coluna', () => {
    const loaded = {
      ...emptyBoardState,
      confirmed: { ...emptyBoardState.confirmed, 1: aColumnOf(1, [['a', 1024]]) },
    };
    const state = scenesLoaded(loaded, [aScene({ id: aSceneId('b'), step: 1 })]);
    expect(boardIds(state.confirmed)[1]).toEqual(['a', 'b']);
  });

  it('os movimentos pendentes não mudam, e seguem por cima do que chegou', () => {
    const move = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });
    const state = scenesLoaded({ ...emptyBoardState, pending: [move] }, [
      aScene({ id: aSceneId('a'), step: 1 }),
    ]);
    expect(state.pending).toEqual([move]);
    expect(boardIds(displayedBoard(state))).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
  });
});
