import { describe, expect, it } from 'vitest';

import { slotNextTo } from '@/domain/board/placement/slotNextTo';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const column = aColumnOf(2, [
  ['a', 1024],
  ['b', 2048],
  ['c', 3072],
  ['d', 4096],
]);
const sceneOf = (id: string): ReturnType<typeof aScene> => {
  const found = column.scenes.filter((scene) => scene.id === id)[0];
  return found ?? aScene();
};
const outsider = aScene({ id: aSceneId('x'), step: 1, position: aPosition(9999) });

describe('domain · board · placement · slotNextTo', () => {
  it('subindo, a cena fica no encaixe de antes da cena de destino', () => {
    expect(slotNextTo(column, sceneOf('d'), sceneOf('b'))).toBe(1);
    expect(slotNextTo(column, sceneOf('c'), sceneOf('a'))).toBe(0);
  });

  it('descendo, a cena fica no encaixe de depois da cena de destino', () => {
    expect(slotNextTo(column, sceneOf('a'), sceneOf('c'))).toBe(2);
    expect(slotNextTo(column, sceneOf('a'), sceneOf('d'))).toBe(3);
  });

  it('vinda de outra coluna, a cena fica antes da cena de destino', () => {
    expect(slotNextTo(column, outsider, sceneOf('b'))).toBe(1);
    expect(slotNextTo(column, outsider, sceneOf('a'))).toBe(0);
  });

  it('solta sobre si mesma, a cena fica onde estava', () => {
    expect(slotNextTo(column, sceneOf('b'), sceneOf('b'))).toBe(1);
  });
});
