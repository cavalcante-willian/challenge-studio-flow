import { describe, expect, it } from 'vitest';

import { moveIntentOf } from '@/presentation/board/dnd/moveIntentOf';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSteps } from '@tests/support/factories/aSteps';
import { outcomeOf } from '@tests/support/outcomeOf';

const board = aBoard([
  aColumnOf(1, [
    ['a', 1024],
    ['b', 2048],
  ]),
  aColumnOf(2, [['c', 1024]]),
]);

const placementOf = (activeId: string, overId: string) => {
  const outcome = outcomeOf(moveIntentOf(board, aSteps(), activeId, overId));
  return 'value' in outcome ? outcome.value.placement : outcome;
};

describe('presentation · board · dnd · moveIntentOf', () => {
  it('soltar sobre a coluna seguinte leva a cena ao fim dela', () => {
    expect(placementOf('a', 'column-2')).toEqual({ step: 2, position: 2048 });
  });

  it('soltar sobre uma cena da coluna seguinte a põe no lugar dela', () => {
    expect(placementOf('a', 'c')).toEqual({ step: 2, position: 512 });
  });

  it('soltar sobre uma cena da mesma coluna é reordenar', () => {
    expect(placementOf('a', 'b')).toEqual({ step: 1, position: 3072 });
  });

  it('soltar sobre a própria coluna manda a cena para o fim dela', () => {
    expect(placementOf('a', 'column-1')).toEqual({ step: 1, position: 3072 });
  });

  it.each([
    ['uma etapa que pula', 'a', 'column-3'],
    ['voltar uma etapa', 'c', 'column-1'],
    ['a cena sobre ela mesma', 'a', 'a'],
    ['uma cena que não existe', 'z', 'column-2'],
    ['um alvo que não existe', 'a', 'z'],
  ])('%s não é um movimento', (_what, activeId, overId) => {
    expect(placementOf(activeId, overId)).toEqual({ error: nothingToMove });
  });
});
