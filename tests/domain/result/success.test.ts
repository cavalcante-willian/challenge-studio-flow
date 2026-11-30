import { describe, expect, it, vi } from 'vitest';

import { success } from '@/domain/result/success';

describe('domain · result · success', () => {
  it('entrega o valor ao ramo de sucesso e devolve o que ele devolve', () => {
    expect(
      success<number, string>(7).resolve(
        (value) => value * 2,
        () => -1,
      ),
    ).toBe(14);
  });

  it('nunca chama o ramo de falha', () => {
    const onFailure = vi.fn();
    success<number, string>(7).resolve((value) => value, onFailure);
    expect(onFailure).not.toHaveBeenCalled();
  });
});
