import { describe, expect, expectTypeOf, it } from 'vitest';

import { type DomainError } from '@/domain/errors/DomainError';
import { type UnexpectedStatus } from '@/domain/errors/integration/UnexpectedStatus';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';

describe('domain · errors · integration · unexpectedStatusError', () => {
  it('é um erro de integração com código e mensagem estáveis, e guarda o status', () => {
    expect(unexpectedStatusError(503)).toEqual({
      category: 'integration',
      kind: 'unexpected-status',
      code: 'SFL-INT-HTP-001',
      message: 'O servidor respondeu de um jeito inesperado. Tente de novo.',
      fieldErrors: {},
      status: 503,
    });
  });

  it('não repete o status na mensagem', () => {
    expect(unexpectedStatusError(503).message).not.toContain('503');
  });

  it('é um erro de domínio', () => {
    expectTypeOf(unexpectedStatusError(500)).toEqualTypeOf<UnexpectedStatus>();
    expectTypeOf<UnexpectedStatus>().toExtend<DomainError>();
  });
});
