import { describe, expect, it } from 'vitest';

import { placeInSlot } from '@/domain/board/placement/placeInSlot';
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
]);
const stranger = aScene({ id: aSceneId('x'), step: 1 });

const placed = (slot: number): unknown => outcomeOf(placeInSlot(column, stranger, slot));

describe('domain · board · placement · placeInSlot', () => {
  it('coloca antes da primeira cena', () => {
    expect(placed(0)).toEqual({ value: { step: 2, position: 512 } });
  });

  it('coloca entre duas cenas', () => {
    expect(placed(1)).toEqual({ value: { step: 2, position: 1536 } });
    expect(placed(2)).toEqual({ value: { step: 2, position: 2560 } });
  });

  it('coloca depois da última, um espaçamento acima dela', () => {
    expect(placed(3)).toEqual({ value: { step: 2, position: 4096 } });
  });

  it('a etapa do lugar é a da coluna, e não a da cena movida', () => {
    expect(placed(0)).toMatchObject({ value: { step: column.step } });
  });

  it('conta o encaixe sem a cena movida, quando ela já está na coluna', () => {
    const moving = aScene({ id: aSceneId('a'), step: 2, position: aPosition(1024) });
    expect(outcomeOf(placeInSlot(column, moving, 2))).toEqual({
      value: { step: 2, position: 4096 },
    });
  });

  it('numa coluna vazia, a primeira posição é um espaçamento', () => {
    expect(outcomeOf(placeInSlot(aColumnOf(3, []), stranger, 0))).toEqual({
      value: { step: 3, position: 1024 },
    });
  });

  it('devolve NoRoomForPosition quando as vizinhas estão coladas', () => {
    const tight = aColumnOf(2, [
      ['a', 1024],
      ['b', 1025],
    ]);
    expect(outcomeOf(placeInSlot(tight, stranger, 1))).toEqual({
      error: noRoomForPositionError(),
    });
  });
});
