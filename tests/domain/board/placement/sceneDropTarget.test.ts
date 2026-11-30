import { describe, expect, it } from 'vitest';

import { sceneDropTarget } from '@/domain/board/placement/sceneDropTarget';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { outcomeOf } from '@tests/support/outcomeOf';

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

const placed = (moving: ReturnType<typeof aScene>, under: string): unknown =>
  outcomeOf(sceneDropTarget(column, sceneOf(under)).placementFor(moving));

describe('domain · board · placement · sceneDropTarget', () => {
  it('subindo na coluna, a cena passa para antes da cena de destino', () => {
    expect(placed(sceneOf('d'), 'b')).toEqual({ value: { step: 2, position: 1536 } });
  });

  it('descendo na coluna, a cena passa para depois da cena de destino', () => {
    expect(placed(sceneOf('a'), 'c')).toEqual({ value: { step: 2, position: 3584 } });
  });

  it('descendo até a última, a cena vai para o fim, um espaçamento depois dela', () => {
    expect(placed(sceneOf('a'), 'd')).toEqual({ value: { step: 2, position: 5120 } });
  });

  it('vinda de outra coluna, a cena entra antes da cena de destino, na etapa da coluna', () => {
    expect(placed(outsider, 'b')).toEqual({ value: { step: 2, position: 1536 } });
  });

  it('vinda de outra coluna, sobre a primeira, entra no começo', () => {
    expect(placed(outsider, 'a')).toEqual({ value: { step: 2, position: 512 } });
  });

  it('solta sobre si mesma, a cena fica na posição que já tinha', () => {
    expect(placed(sceneOf('b'), 'b')).toEqual({ value: { step: 2, position: 2048 } });
  });

  it('devolve NoRoomForPosition quando as vizinhas do encaixe estão coladas', () => {
    const tight = aColumnOf(2, [
      ['a', 1024],
      ['b', 1025],
    ]);
    const under = tight.scenes.filter((scene) => scene.id === 'b')[0] ?? aScene();
    expect(outcomeOf(sceneDropTarget(tight, under).placementFor(outsider))).toEqual({
      error: noRoomForPositionError(),
    });
  });
});
