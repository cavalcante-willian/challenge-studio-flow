import { describe, expect, it } from 'vitest';

import { emptyBoardOf } from '@/domain/board/emptyBoardOf';

import { aSteps } from '@tests/support/factories/aSteps';

describe('domain · board · emptyBoardOf', () => {
  it('tem uma coluna para cada etapa da produção, todas sem cenas', () => {
    expect(emptyBoardOf(aSteps())).toEqual({
      1: { step: 1, scenes: [] },
      2: { step: 2, scenes: [] },
      3: { step: 3, scenes: [] },
      4: { step: 4, scenes: [] },
      5: { step: 5, scenes: [] },
    });
  });

  it('só tem as etapas da produção: com duas etapas, duas colunas', () => {
    expect(Object.keys(emptyBoardOf(aSteps().slice(0, 2)))).toEqual(['1', '2']);
  });

  it('a coluna fica na chave do id da etapa, mesmo que ele não seja a posição', () => {
    const board = emptyBoardOf([{ id: 30, label: 'A', description: '' }]);
    expect(board[30]).toEqual({ step: 30, scenes: [] });
  });
});
