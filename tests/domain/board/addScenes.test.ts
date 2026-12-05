import { describe, expect, it } from 'vitest';

import { addScenes } from '@/domain/board/addScenes';
import { columnOf } from '@/domain/board/columnOf';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const sceneIn = (id: string, step: 1 | 2 | 3, position: number) =>
  aScene({ id: aSceneId(id), step, position: aPosition(position) });

describe('domain · board · addScenes', () => {
  it('põe cada cena na coluna da etapa dela, na ordem da coluna', () => {
    const board = aBoard([aColumnOf(1, [['b', 2048]])]);
    const result = addScenes(board, [sceneIn('a', 1, 1024), sceneIn('c', 2, 1024)]);
    expect(boardIds(result)).toEqual({ 1: ['a', 'b'], 2: ['c'], 3: [], 4: [], 5: [] });
  });

  it('uma cena que o quadro já tinha é trocada pela que chegou, e não aparece duas vezes', () => {
    const board = aBoard([aColumnOf(1, [['a', 1024]])]);
    const result = addScenes(board, [sceneIn('a', 1, 4096)]);
    expect(columnOf(result, 1).scenes.map(({ id, position }) => [id, position])).toEqual([
      ['a', 4096],
    ]);
  });

  it('uma cena que mudou de etapa sai da coluna antiga', () => {
    const board = aBoard([aColumnOf(1, [['a', 1024]])]);
    const result = addScenes(board, [sceneIn('a', 2, 1024)]);
    expect(boardIds(result)).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
  });

  it('sem cenas, o quadro fica como estava', () => {
    const board = aBoard([aColumnOf(1, [['a', 1024]])]);
    expect(addScenes(board, [])).toEqual(board);
  });

  it('não muda o quadro recebido', () => {
    const board = aBoard([aColumnOf(1, [['a', 1024]])]);
    addScenes(board, [sceneIn('b', 1, 2048)]);
    expect(boardIds(board)[1]).toEqual(['a']);
  });
});
