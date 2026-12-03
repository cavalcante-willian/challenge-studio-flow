import { describe, expect, it } from 'vitest';

import { endOfColumn } from '@/domain/board/placement/endOfColumn';
import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';

import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · board · placement · endOfColumn', () => {
  it('é um espaçamento acima da última cena', () => {
    const column = aColumnOf(1, [
      ['a', 1024],
      ['b', 2048],
      ['c', 3072],
    ]);
    expect(outcomeOf(endOfColumn(column))).toEqual({ value: 4096 });
  });

  it('numa coluna vazia, é o primeiro espaçamento', () => {
    expect(outcomeOf(endOfColumn(aColumnOf(1, [])))).toEqual({ value: 1024 });
  });

  it('só conta a última posição, qualquer que seja o vão entre as anteriores', () => {
    const column = aColumnOf(1, [
      ['a', 10],
      ['b', 5000],
    ]);
    expect(outcomeOf(endOfColumn(column))).toEqual({ value: 6024 });
  });

  it('não depende da etapa da coluna', () => {
    const scenes = [['a', 1024]] as const;
    expect(outcomeOf(endOfColumn(aColumnOf(4, scenes)))).toEqual(
      outcomeOf(endOfColumn(aColumnOf(1, scenes))),
    );
  });

  it('devolve InvalidPosition quando a posição do fim já não é um inteiro seguro', () => {
    const last = Number.MAX_SAFE_INTEGER;
    expect(outcomeOf(endOfColumn(aColumnOf(1, [['a', last]])))).toEqual({
      error: invalidPositionError(),
    });
  });
});
