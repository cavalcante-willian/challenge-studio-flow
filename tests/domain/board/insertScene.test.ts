import { describe, expect, it } from 'vitest';

import { insertScene } from '@/domain/board/insertScene';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const board = aBoard([
  aColumnOf(2, [
    ['a', 1024],
    ['c', 3072],
  ]),
  aColumnOf(3, [['z', 1024]]),
]);
const scene = (id: string, step: 2 | 3, position: number) =>
  aScene({ id: aSceneId(id), step, position: aPosition(position) });

describe('domain · board · insertScene', () => {
  it('põe a cena na coluna da etapa dela, no lugar que a posição manda', () => {
    expect(boardIds(insertScene(board, scene('b', 2, 2048)))[2]).toEqual(['a', 'b', 'c']);
  });

  it('põe antes da primeira e depois da última', () => {
    expect(boardIds(insertScene(board, scene('s', 2, 512)))[2]).toEqual(['s', 'a', 'c']);
    expect(boardIds(insertScene(board, scene('e', 2, 9000)))[2]).toEqual(['a', 'c', 'e']);
  });

  it('desempata pelo id quando a posição é a mesma', () => {
    expect(boardIds(insertScene(board, scene('b', 2, 1024)))[2]).toEqual(['a', 'b', 'c']);
  });

  it('não mexe nas outras colunas', () => {
    expect(boardIds(insertScene(board, scene('b', 2, 2048)))[3]).toEqual(['z']);
  });

  it('não altera o quadro recebido', () => {
    insertScene(board, scene('b', 2, 2048));
    expect(boardIds(board)[2]).toEqual(['a', 'c']);
  });
});
