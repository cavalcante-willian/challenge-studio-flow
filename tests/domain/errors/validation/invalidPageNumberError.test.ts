import { describe, expect, it } from 'vitest';

import { invalidPageNumberError } from '@/domain/errors/validation/invalidPageNumberError';

describe('domain · errors · validation · invalidPageNumberError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidPageNumberError()).toEqual({
      category: 'validation',
      kind: 'invalid-page-number',
      code: 'SFL-VAL-PAG-001',
      message: 'Número de página inválido.',
      fieldErrors: {},
    });
  });
});
