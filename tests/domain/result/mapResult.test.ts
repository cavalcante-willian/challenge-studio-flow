import { describe, expect, it } from 'vitest';

import { failure } from '@/domain/result/failure';
import { mapResult } from '@/domain/result/mapResult';
import { success } from '@/domain/result/success';

describe('domain · result · mapResult', () => {
  it('transforma o valor de um sucesso', () => {
    const mapped = mapResult(success<number, string>(2), (value) => value * 5);
    expect(
      mapped.resolve<unknown>(
        (value) => ({ value }),
        (error) => ({ error }),
      ),
    ).toEqual({ value: 10 });
  });

  it('deixa o erro passar sem chamar a transformação', () => {
    let called = false;
    const mapped = mapResult(failure<string, number>('falhou'), (value) => {
      called = true;
      return value;
    });
    expect(
      mapped.resolve<unknown>(
        (value) => ({ value }),
        (error) => ({ error }),
      ),
    ).toEqual({ error: 'falhou' });
    expect(called).toBe(false);
  });
});
