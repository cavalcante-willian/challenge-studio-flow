import { describe, expect, it } from 'vitest';

import { emptyBoardOf } from '@/domain/board/emptyBoardOf';
import { emptyBoardStateOf } from '@/domain/board/state/emptyBoardStateOf';

import { aSteps } from '@tests/support/factories/aSteps';

describe('domain · board · state · emptyBoardStateOf', () => {
  it('é o quadro vazio das etapas da produção, e nenhum movimento pendente', () => {
    expect(emptyBoardStateOf(aSteps())).toEqual({
      confirmed: emptyBoardOf(aSteps()),
      pending: [],
    });
  });

  it('cada chamada devolve um estado novo, que não se compartilha', () => {
    expect(emptyBoardStateOf(aSteps())).not.toBe(emptyBoardStateOf(aSteps()));
  });
});
