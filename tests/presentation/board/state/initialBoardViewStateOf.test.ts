import { describe, expect, it } from 'vitest';

import { initialBoardViewStateOf } from '@/presentation/board/state/initialBoardViewStateOf';

import { aSteps } from '@tests/support/factories/aSteps';

describe('presentation · board · state · initialBoardViewStateOf', () => {
  it('tem uma coluna para cada etapa, todas paradas, e nenhum aviso nem movimento pendente', () => {
    const state = initialBoardViewStateOf(aSteps());
    expect({
      columns: Object.keys(state.board.confirmed),
      loads: Object.values(state.loads).map(({ kind }) => kind),
      pending: state.board.pending,
      notice: state.notice,
    }).toEqual({
      columns: ['1', '2', '3', '4', '5'],
      loads: ['idle', 'idle', 'idle', 'idle', 'idle'],
      pending: [],
      notice: [],
    });
  });

  it('só tem as etapas da produção: com duas etapas, duas colunas e dois carregamentos', () => {
    const state = initialBoardViewStateOf(aSteps().slice(0, 2));
    expect([Object.keys(state.board.confirmed), Object.keys(state.loads)]).toEqual([
      ['1', '2'],
      ['1', '2'],
    ]);
  });
});
