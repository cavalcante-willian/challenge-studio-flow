import { describe, expect, it } from 'vitest';

import { columnOf } from '@/domain/board/columnOf';
import { moveRequested } from '@/presentation/board/state/moveRequested';
import { moveSucceeded } from '@/presentation/board/state/moveSucceeded';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const move = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });
const requested = moveRequested(
  aBoardViewState({ board: { confirmed: aBoard([aColumnOf(1, [['a', 1024]])]), pending: [] } }),
  move,
);

describe('presentation · board · state · moveSucceeded', () => {
  it('o pendente sai dos pendentes', () => {
    const confirmed = aScene({ id: aSceneId('a'), step: 2 });
    expect(moveSucceeded(requested, move.id, confirmed).board.pending).toEqual([]);
  });

  it('a cena que o servidor devolveu passa a ser a confirmada, e não a que se enviou', () => {
    const confirmed = aScene({ id: aSceneId('a'), step: 2, position: aPosition(1536) });
    const state = moveSucceeded(requested, move.id, confirmed);
    expect(columnOf(state.board.confirmed, 2).scenes.map(({ position }) => position)).toEqual([
      1536,
    ]);
  });

  it('a cena sai da coluna de origem', () => {
    const state = moveSucceeded(requested, move.id, aScene({ id: aSceneId('a'), step: 2 }));
    expect(boardIds(state.board.confirmed)).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
  });

  it('o aviso e o carregamento das colunas não mudam', () => {
    const state = moveSucceeded(requested, move.id, aScene({ id: aSceneId('a'), step: 2 }));
    expect([state.notice, state.loads]).toEqual([requested.notice, requested.loads]);
  });
});
