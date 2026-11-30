import { describe, expect, it, vi } from 'vitest';

import { failure } from '@/domain/result/failure';

describe('domain · result · failure', () => {
  it('entrega o erro ao ramo de falha e devolve o que ele devolve', () => {
    expect(
      failure<string, number>('quebrou').resolve(
        () => 'ok',
        (error) => `erro: ${error}`,
      ),
    ).toBe('erro: quebrou');
  });

  it('nunca chama o ramo de sucesso', () => {
    const onSuccess = vi.fn();
    failure<string, number>('quebrou').resolve(onSuccess, (error) => error);
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
