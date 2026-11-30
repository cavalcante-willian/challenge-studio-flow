import { describe, expect, expectTypeOf, it } from 'vitest';

import { type DomainError } from '@/domain/errors/DomainError';
import { type NetworkFailure } from '@/domain/errors/integration/NetworkFailure';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';

describe('domain · errors · integration · networkFailureError', () => {
  it('é um erro de integração com código e mensagem estáveis', () => {
    expect(networkFailureError()).toEqual({
      category: 'integration',
      kind: 'network-failure',
      code: 'SFL-INT-NET-001',
      message: 'Não foi possível falar com o servidor. Tente de novo.',
      fieldErrors: {},
    });
  });

  it('é um erro de domínio', () => {
    expectTypeOf(networkFailureError()).toEqualTypeOf<NetworkFailure>();
    expectTypeOf<NetworkFailure>().toExtend<DomainError>();
  });
});
