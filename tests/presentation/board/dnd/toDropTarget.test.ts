import { describe, expect, it } from 'vitest';

import { toDropTarget } from '@/presentation/board/dnd/toDropTarget';
import { unknownDropTarget } from '@/presentation/board/dnd/unknownDropTarget';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { outcomeOf } from '@tests/support/outcomeOf';

const board = aBoard([aColumnOf(2, [['a', 1024]])]);
const moving = aScene({ step: 1 });

const placementOn = (overId: string) => {
  const outcome = outcomeOf(toDropTarget(board, overId));
  return 'value' in outcome ? outcomeOf(outcome.value.placementFor(moving)) : outcome;
};

describe('presentation · board · dnd · toDropTarget', () => {
  it('soltar sobre uma coluna leva a cena ao fim dela', () => {
    expect(placementOn('column-2')).toEqual({ value: { step: 2, position: 2048 } });
  });

  it('soltar sobre uma cena põe a outra no lugar dela', () => {
    expect(placementOn('a')).toEqual({ value: { step: 2, position: 512 } });
  });

  it('um identificador que não é de nada do quadro não é um alvo', () => {
    expect(placementOn('z')).toEqual({ error: unknownDropTarget });
  });

  it('uma coluna vazia também é um alvo: a cena vai para o primeiro lugar dela', () => {
    expect(placementOn('column-3')).toEqual({ value: { step: 3, position: 1024 } });
  });
});
