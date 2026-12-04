import { describe, expect, it } from 'vitest';

import { sceneTargetOf } from '@/presentation/board/dnd/sceneTargetOf';
import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('presentation · board · dnd · sceneTargetOf', () => {
  it('o identificador de uma cena do quadro dá o alvo que põe a outra no lugar dela', () => {
    const board = aBoard([aColumnOf(2, [['a', 1024]])]);
    const outcome = outcomeOf(sceneTargetOf(board, 'a'));
    const placement =
      'value' in outcome ? outcomeOf(outcome.value.placementFor(aScene({ step: 1 }))) : outcome;
    expect(placement).toEqual({ value: { step: 2, position: 512 } });
  });

  it.each(['b', '', '   ', 'column-2'])('o identificador %j não é de uma cena do quadro', (id) => {
    const board = aBoard([aColumnOf(2, [['a', 1024]])]);
    expect(outcomeOf(sceneTargetOf(board, id))).toEqual({ error: unknownDropTarget });
  });
});
