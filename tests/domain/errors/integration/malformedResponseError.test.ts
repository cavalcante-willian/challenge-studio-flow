import { describe, expect, expectTypeOf, it } from 'vitest';

import { type DomainError } from '@/domain/errors/DomainError';
import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';

describe('domain · errors · integration · malformedResponseError', () => {
  it('é um erro de integração com código e mensagem estáveis', () => {
    expect(malformedResponseError()).toEqual({
      category: 'integration',
      kind: 'malformed-response',
      code: 'SFL-INT-RES-001',
      message: 'O servidor enviou uma resposta que não foi entendida. Tente de novo.',
      fieldErrors: {},
    });
  });

  it('é um erro de domínio', () => {
    expectTypeOf(malformedResponseError()).toEqualTypeOf<MalformedResponse>();
    expectTypeOf<MalformedResponse>().toExtend<DomainError>();
  });
});
