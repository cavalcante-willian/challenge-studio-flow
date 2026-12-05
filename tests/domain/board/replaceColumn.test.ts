import { describe, expect, it } from 'vitest';

import { replaceColumn } from '@/domain/board/replaceColumn';

import { boardIds } from '@tests/support/boardIds';
import { emptyBoard } from '@tests/support/emptyBoard';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';

describe('domain · board · replaceColumn', () => {
  it('troca a coluna da etapa, e só ela', () => {
    const board = aBoard([aColumnOf(1, [['a', 1024]]), aColumnOf(2, [['b', 1024]])]);
    const replaced = replaceColumn(
      board,
      aColumnOf(2, [
        ['c', 1024],
        ['d', 2048],
      ]),
    );
    expect(boardIds(replaced)).toEqual({ 1: ['a'], 2: ['c', 'd'], 3: [], 4: [], 5: [] });
  });

  it('põe uma coluna numa etapa que estava vazia', () => {
    expect(boardIds(replaceColumn(emptyBoard, aColumnOf(5, [['z', 1024]])))).toEqual({
      1: [],
      2: [],
      3: [],
      4: [],
      5: ['z'],
    });
  });

  it('não altera o quadro recebido', () => {
    replaceColumn(emptyBoard, aColumnOf(3, [['a', 1024]]));
    expect(boardIds(emptyBoard)).toEqual({ 1: [], 2: [], 3: [], 4: [], 5: [] });
  });
});
