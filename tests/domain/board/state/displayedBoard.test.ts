import { describe, expect, it } from 'vitest';

import { findScene } from '@/domain/board/findScene';
import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { emptyBoardState } from '@/domain/board/state/emptyBoardState';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aSceneId } from '@tests/support/factories/aSceneId';

const confirmed = aBoard([
  aColumnOf(1, [
    ['a', 1024],
    ['b', 2048],
  ]),
]);

describe('domain · board · state · displayedBoard', () => {
  it('sem pendentes, mostra o confirmado como está', () => {
    expect(displayedBoard({ confirmed, pending: [] })).toBe(confirmed);
  });

  it('com um pendente, mostra a cena no lugar para onde ela foi', () => {
    const pending = [aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 })];
    expect(boardIds(displayedBoard({ confirmed, pending }))).toEqual({
      1: ['b'],
      2: ['a'],
      3: [],
      4: [],
      5: [],
    });
  });

  it('com vários pendentes, mostra a cena em cada coluna, e dois da mesma cena se compõem', () => {
    const pending = [
      aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 }),
      aPendingMove({ id: 'm2', sceneId: 'b', step: 2, position: 2048 }),
      aPendingMove({ id: 'm3', sceneId: 'a', step: 3, position: 1024 }),
    ];
    const shown = displayedBoard({ confirmed, pending });
    expect(boardIds(shown)).toEqual({ 1: [], 2: ['b'], 3: ['a'], 4: [], 5: [] });
    expect(findScene(shown, aSceneId('a'))?.step).toBe(3);
  });

  it('um pendente de uma cena que não está carregada não muda nada', () => {
    const pending = [aPendingMove({ id: 'm1', sceneId: 'x', step: 2, position: 1024 })];
    expect(boardIds(displayedBoard({ confirmed, pending }))).toEqual(boardIds(confirmed));
  });

  it('o estado vazio mostra o quadro vazio', () => {
    expect(displayedBoard(emptyBoardState)).toBe(emptyBoardState.confirmed);
  });
});
