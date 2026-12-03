import { describe, expect, it } from 'vitest';

import { invalidProductionIdError } from '@/domain/errors/validation/invalidProductionIdError';

describe('domain · errors · validation · invalidProductionIdError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidProductionIdError()).toEqual({
      category: 'validation',
      kind: 'invalid-production-id',
      code: 'SFL-VAL-PRD-001',
      message: 'Identificador de produção inválido.',
      fieldErrors: {},
    });
  });
});
