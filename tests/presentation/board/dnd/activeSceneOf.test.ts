import { describe, expect, it } from 'vitest';

import { activeSceneOf } from '@/presentation/board/dnd/activeSceneOf';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { outcomeOf } from '@tests/support/outcomeOf';

const board = aBoard([aColumnOf(2, [['a', 1024]])]);

describe('presentation · board · dnd · activeSceneOf', () => {
  it('acha a cena arrastada pelo identificador, na coluna em que está', () => {
    const outcome = outcomeOf(activeSceneOf(board, 'a'));
    expect('value' in outcome && [outcome.value.id, outcome.value.step]).toEqual(['a', 2]);
  });

  it.each(['b', '', '   '])('o identificador %j não é de nenhuma cena do quadro', (id) => {
    expect(outcomeOf(activeSceneOf(board, id))).toEqual({ error: nothingToMove });
  });
});
