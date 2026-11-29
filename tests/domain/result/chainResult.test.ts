import { describe, expect, it, vi } from 'vitest';

import { chainResult } from '@/domain/result/chainResult';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · result · chainResult', () => {
  it('entrega o valor ao próximo passo e devolve o resultado dele', () => {
    const chained = chainResult(success<number, string>(2), (value) =>
      success<number, string>(value * 5),
    );
    expect(outcomeOf(chained)).toEqual({ value: 10 });
  });

  it('devolve a falha do próximo passo', () => {
    const chained = chainResult(success<number, string>(2), () =>
      failure<string, number>('depois'),
    );
    expect(outcomeOf(chained)).toEqual({ error: 'depois' });
  });

  it('deixa o erro anterior passar sem chamar o próximo passo', () => {
    const next = vi.fn(() => success<number, string>(1));
    const chained = chainResult(failure<string, number>('antes'), next);
    expect(outcomeOf(chained)).toEqual({ error: 'antes' });
    expect(next).not.toHaveBeenCalled();
  });
});
