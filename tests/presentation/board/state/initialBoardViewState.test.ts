import { describe, expect, it } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';
import { initialBoardViewState } from '@/presentation/board/state/initialBoardViewState';

import { boardIds } from '@tests/support/boardIds';

describe('presentation · board · state · initialBoardViewState', () => {
  it('nenhuma coluna pediu nada ainda', () => {
    expect(allStepIds.map((step) => initialBoardViewState.loads[step].kind)).toEqual([
      'idle',
      'idle',
      'idle',
      'idle',
      'idle',
    ]);
  });

  it('o quadro está vazio, sem movimento pendente', () => {
    expect(boardIds(initialBoardViewState.board.confirmed)).toEqual({
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
    });
    expect(initialBoardViewState.board.pending).toEqual([]);
  });

  it('não há aviso de falha', () => {
    expect(initialBoardViewState.notice).toEqual([]);
  });
});
