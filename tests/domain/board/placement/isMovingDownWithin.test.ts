import { describe, expect, it } from 'vitest';

import { isMovingDownWithin } from '@/domain/board/placement/isMovingDownWithin';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const column = aColumnOf(2, [
  ['a', 1024],
  ['b', 2048],
  ['c', 3072],
]);
const sceneOf = (id: string): ReturnType<typeof aScene> => {
  const found = column.scenes.filter((scene) => scene.id === id)[0];
  return found ?? aScene();
};

describe('domain · board · placement · isMovingDownWithin', () => {
  it('é verdadeiro quando a cena está na coluna, acima da cena de destino', () => {
    expect(isMovingDownWithin(column, sceneOf('a'), sceneOf('c'))).toBe(true);
  });

  it('é falso quando a cena está abaixo da cena de destino', () => {
    expect(isMovingDownWithin(column, sceneOf('c'), sceneOf('a'))).toBe(false);
  });

  it('é falso quando a cena vem de outra coluna, mesmo com posição menor', () => {
    const outsider = aScene({ id: aSceneId('x'), step: 1, position: aPosition(1) });
    expect(isMovingDownWithin(column, outsider, sceneOf('c'))).toBe(false);
  });

  it('é falso quando a cena é solta sobre si mesma', () => {
    expect(isMovingDownWithin(column, sceneOf('b'), sceneOf('b'))).toBe(false);
  });
});
