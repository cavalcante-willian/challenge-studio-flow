import { describe, expect, it } from 'vitest';

import { type Column } from '@/domain/board/Column';
import { emptyBoard } from '@/domain/board/emptyBoard';
import { mapColumns } from '@/domain/board/mapColumns';
import { allStepIds } from '@/domain/step/allStepIds';

import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';

describe('domain · board · mapColumns', () => {
  it('aplica a transformação a cada coluna, e nenhuma etapa fica sem coluna', () => {
    const seen: number[] = [];
    const board = mapColumns(emptyBoard, (column) => {
      seen.push(column.step);
      return column;
    });
    expect(seen).toEqual([...allStepIds]);
    expect(Object.keys(board).map(Number)).toEqual([...allStepIds]);
  });

  it('põe cada coluna transformada na chave da sua etapa', () => {
    const marked = (column: Column): Column => ({
      ...column,
      scenes: aColumnOf(1, [['x', 1024]]).scenes,
    });
    const board = mapColumns(emptyBoard, marked);
    expect(allStepIds.map((step) => board[step].scenes.length)).toEqual([1, 1, 1, 1, 1]);
  });

  it('não altera o quadro recebido', () => {
    const board = aBoard([aColumnOf(2, [['a', 1024]])]);
    mapColumns(board, (column) => ({ ...column, scenes: [] }));
    expect(board[2].scenes).toHaveLength(1);
  });
});
