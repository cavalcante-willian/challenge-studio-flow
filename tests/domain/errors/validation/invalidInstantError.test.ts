import { describe, expect, it } from 'vitest';

import { invalidInstantError } from '@/domain/errors/validation/invalidInstantError';

describe('domain · errors · validation · invalidInstantError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidInstantError()).toEqual({
      category: 'validation',
      kind: 'invalid-instant',
      code: 'SFL-VAL-INS-001',
      message: 'Instante inválido.',
      fieldErrors: {},
    });
  });
});
