import { describe, expect, it, vi } from 'vitest';

import { chainResultAsync } from '@/domain/result/chainResultAsync';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · result · chainResultAsync', () => {
  it('entrega o valor ao próximo passo e devolve o resultado dele', async () => {
    const chained = await chainResultAsync(success<number, string>(2), (value) =>
      Promise.resolve(success<number, string>(value * 5)),
    );
    expect(outcomeOf(chained)).toEqual({ value: 10 });
  });

  it('devolve a falha do próximo passo', async () => {
    const chained = await chainResultAsync(success<number, string>(2), () =>
      Promise.resolve(failure<string, number>('depois')),
    );
    expect(outcomeOf(chained)).toEqual({ error: 'depois' });
  });

  it('deixa o erro anterior passar sem chamar o próximo passo', async () => {
    const next = vi.fn(() => Promise.resolve(success<number, string>(1)));
    const chained = await chainResultAsync(failure<string, number>('antes'), next);
    expect(outcomeOf(chained)).toEqual({ error: 'antes' });
    expect(next).not.toHaveBeenCalled();
  });

  it('entrega uma promessa que resolve com a falha, e não que rejeita', async () => {
    const pending = chainResultAsync(failure<string, number>('antes'), () =>
      Promise.resolve(success<number, string>(1)),
    );
    await expect(pending).resolves.toBeDefined();
  });
});
