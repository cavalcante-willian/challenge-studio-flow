import { describe, expect, it, vi } from 'vitest';

import { failure } from '@/domain/result/failure';
import { mapError } from '@/domain/result/mapError';
import { success } from '@/domain/result/success';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · result · mapError', () => {
  it('transforma o erro de uma falha', () => {
    const mapped = mapError(failure<string, number>('falhou'), (error) => error.length);
    expect(outcomeOf(mapped)).toEqual({ error: 6 });
  });

  it('deixa o valor de um sucesso passar sem chamar a transformação', () => {
    const transform = vi.fn((error: string) => error.length);
    const mapped = mapError(success<number, string>(7), transform);
    expect(outcomeOf(mapped)).toEqual({ value: 7 });
    expect(transform).not.toHaveBeenCalled();
  });
});
