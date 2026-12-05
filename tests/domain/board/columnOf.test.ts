import { describe, expect, it } from 'vitest';

import { columnOf } from '@/domain/board/columnOf';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';

describe('domain · board · columnOf', () => {
  it('é a coluna da etapa, com as cenas dela', () => {
    const board = aBoard([aColumnOf(2, [['a', 1024]])]);
    expect(columnOf(board, 2)).toEqual(aColumnOf(2, [['a', 1024]]));
  });

  it('uma etapa vazia do quadro é uma coluna sem cenas', () => {
    expect(columnOf(aBoard(), 3)).toEqual({ step: 3, scenes: [] });
  });

  it('uma etapa que o quadro não tem é uma coluna vazia daquela etapa, e não um erro', () => {
    expect(columnOf(aBoard(), 9)).toEqual({ step: 9, scenes: [] });
  });
});
