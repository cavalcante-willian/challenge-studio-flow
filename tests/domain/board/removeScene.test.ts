import { describe, expect, it } from 'vitest';

import { removeScene } from '@/domain/board/removeScene';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSceneId } from '@tests/support/factories/aSceneId';

const board = aBoard([
  aColumnOf(1, [
    ['a', 1024],
    ['b', 2048],
  ]),
  aColumnOf(3, [['c', 1024]]),
]);

describe('domain · board · removeScene', () => {
  it('tira a cena da coluna em que ela está, e as outras ficam na ordem', () => {
    expect(boardIds(removeScene(board, aSceneId('a')))).toEqual({
      1: ['b'],
      2: [],
      3: ['c'],
      4: [],
      5: [],
    });
  });

  it('com uma cena que o quadro não tem, devolve o mesmo quadro', () => {
    expect(boardIds(removeScene(board, aSceneId('x')))).toEqual(boardIds(board));
  });

  it('não altera o quadro recebido', () => {
    removeScene(board, aSceneId('a'));
    expect(boardIds(board)[1]).toEqual(['a', 'b']);
  });
});
