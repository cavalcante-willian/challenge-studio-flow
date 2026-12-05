import { describe, expect, it } from 'vitest';

import { type Column } from '@/domain/board/Column';
import { columnOf } from '@/domain/board/columnOf';
import { mapColumns } from '@/domain/board/mapColumns';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';

describe('domain · board · mapColumns', () => {
  it('aplica a transformação a cada coluna, e nenhuma etapa fica sem coluna', () => {
    const seen: number[] = [];
    const board = mapColumns(aBoard(), (column) => {
      seen.push(column.step);
      return column;
    });
    expect(seen).toEqual([1, 2, 3, 4, 5]);
    expect(Object.keys(board).map(Number)).toEqual([1, 2, 3, 4, 5]);
  });

  it('põe cada coluna transformada na chave da sua etapa', () => {
    const marked = (column: Column): Column => ({
      ...column,
      scenes: aColumnOf(1, [['x', 1024]]).scenes,
    });
    const board = mapColumns(aBoard(), marked);
    expect([1, 2, 3, 4, 5].map((step) => columnOf(board, step).scenes.length)).toEqual([
      1, 1, 1, 1, 1,
    ]);
  });

  it('não altera o quadro recebido', () => {
    const board = aBoard([aColumnOf(2, [['a', 1024]])]);
    mapColumns(board, (column) => ({ ...column, scenes: [] }));
    expect(columnOf(board, 2).scenes).toHaveLength(1);
  });

  it('mantém só as etapas que o quadro tem: um quadro de duas etapas continua com duas', () => {
    const two = { 7: { step: 7, scenes: [] }, 9: { step: 9, scenes: [] } };
    expect(Object.keys(mapColumns(two, (column) => column))).toEqual(['7', '9']);
  });
});
