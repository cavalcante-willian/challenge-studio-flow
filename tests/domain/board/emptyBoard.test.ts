import { describe, expect, it } from 'vitest';

import { emptyBoard } from '@/domain/board/emptyBoard';
import { allStepIds } from '@/domain/step/allStepIds';

describe('domain · board · emptyBoard', () => {
  it('tem uma coluna para cada etapa do fluxo, e nenhuma a mais', () => {
    expect(Object.keys(emptyBoard).map(Number)).toEqual([...allStepIds]);
  });

  it('cada coluna é a da sua etapa e não tem nenhuma cena', () => {
    expect(allStepIds.map((step) => emptyBoard[step])).toEqual(
      allStepIds.map((step) => ({ step, scenes: [] })),
    );
  });
});
