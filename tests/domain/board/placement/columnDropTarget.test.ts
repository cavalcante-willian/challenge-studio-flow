import { describe, expect, it } from 'vitest';

import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { outcomeOf } from '@tests/support/outcomeOf';

const column = aColumnOf(2, [
  ['a', 1024],
  ['b', 2048],
  ['c', 3072],
]);

describe('domain · board · placement · columnDropTarget', () => {
  it('manda a cena de outra coluna para o fim, um espaçamento depois da última', () => {
    const target = columnDropTarget(column);
    expect(outcomeOf(target.placementFor(aScene({ id: aSceneId('x'), step: 1 })))).toEqual({
      value: { step: 2, position: 4096 },
    });
  });

  it('manda a cena da própria coluna para o fim, sem contar a si mesma', () => {
    const target = columnDropTarget(column);
    const first = column.scenes.slice(0, 1)[0] ?? aScene();
    expect(outcomeOf(target.placementFor(first))).toEqual({ value: { step: 2, position: 4096 } });
  });

  it('manda a última cena para o fim da coluna, um espaçamento depois da penúltima', () => {
    const target = columnDropTarget(column);
    expect(outcomeOf(target.placementFor(aScene({ id: aSceneId('c'), step: 2 })))).toEqual({
      value: { step: 2, position: 3072 },
    });
  });

  it('numa coluna vazia, a cena fica na primeira posição', () => {
    const target = columnDropTarget(aColumnOf(4, []));
    expect(outcomeOf(target.placementFor(aScene({ step: 3 })))).toEqual({
      value: { step: 4, position: 1024 },
    });
  });
});
