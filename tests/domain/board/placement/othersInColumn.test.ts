import { describe, expect, it } from 'vitest';

import { othersInColumn } from '@/domain/board/placement/othersInColumn';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const column = aColumnOf(2, [
  ['a', 1024],
  ['b', 2048],
  ['c', 3072],
]);

describe('domain · board · placement · othersInColumn', () => {
  it('tira a cena movida e mantém a ordem das demais', () => {
    const ids = othersInColumn(column, aScene({ id: aSceneId('b') })).map((scene) => scene.id);
    expect(ids).toEqual(['a', 'c']);
  });

  it('devolve todas as cenas quando a movida vem de outra coluna', () => {
    expect(othersInColumn(column, aScene({ id: aSceneId('x') }))).toEqual(column.scenes);
  });

  it('não altera a coluna recebida', () => {
    othersInColumn(column, aScene({ id: aSceneId('a') }));
    expect(column.scenes).toHaveLength(3);
  });
});
