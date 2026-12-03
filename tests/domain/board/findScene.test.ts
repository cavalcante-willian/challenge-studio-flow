import { describe, expect, it } from 'vitest';

import { emptyBoard } from '@/domain/board/emptyBoard';
import { findScene } from '@/domain/board/findScene';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSceneId } from '@tests/support/factories/aSceneId';

const board = aBoard([aColumnOf(1, [['a', 1024]]), aColumnOf(4, [['d', 1024]])]);

describe('domain · board · findScene', () => {
  it('acha a cena na coluna em que ela está, seja qual for', () => {
    expect(findScene(board, aSceneId('a'))).toMatchObject({ id: 'a', step: 1 });
    expect(findScene(board, aSceneId('d'))).toMatchObject({ id: 'd', step: 4 });
  });

  it('diz `undefined` para uma cena que o quadro não tem carregada', () => {
    expect(findScene(board, aSceneId('x'))).toBeUndefined();
    expect(findScene(emptyBoard, aSceneId('a'))).toBeUndefined();
  });
});
