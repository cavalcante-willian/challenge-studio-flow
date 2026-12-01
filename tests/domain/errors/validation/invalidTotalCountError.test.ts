import { describe, expect, it } from 'vitest';

import { invalidTotalCountError } from '@/domain/errors/validation/invalidTotalCountError';

describe('domain · errors · validation · invalidTotalCountError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidTotalCountError()).toEqual({
      category: 'validation',
      kind: 'invalid-total-count',
      code: 'SFL-VAL-PAG-003',
      message: 'Total de itens inválido.',
      fieldErrors: {},
    });
  });
});
