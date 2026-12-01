import { describe, expect, it } from 'vitest';

import { invalidPageSizeError } from '@/domain/errors/validation/invalidPageSizeError';

describe('domain · errors · validation · invalidPageSizeError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidPageSizeError()).toEqual({
      category: 'validation',
      kind: 'invalid-page-size',
      code: 'SFL-VAL-PAG-002',
      message: 'Tamanho de página inválido.',
      fieldErrors: {},
    });
  });
});
