import { describe, expect, it } from 'vitest';

import { columnTargetOf } from '@/presentation/board/dnd/columnTargetOf';
import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('presentation · board · dnd · columnTargetOf', () => {
  it('o identificador de uma coluna dá o alvo que leva a cena ao fim dela', () => {
    const board = aBoard([aColumnOf(2, [['a', 1024]])]);
    const outcome = outcomeOf(columnTargetOf(board, 'column-2'));
    const placement =
      'value' in outcome ? outcomeOf(outcome.value.placementFor(aScene({ step: 1 }))) : outcome;
    expect(placement).toEqual({ value: { step: 2, position: 2048 } });
  });

  it.each(['column-9', 'column-', '2', 'a', ''])(
    'o identificador %j não é de uma coluna',
    (overId) => {
      expect(outcomeOf(columnTargetOf(aBoard(), overId))).toEqual({ error: unknownDropTarget });
    },
  );
});
