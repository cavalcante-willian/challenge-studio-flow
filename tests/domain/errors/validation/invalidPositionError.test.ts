import { describe, expect, it } from 'vitest';

import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';

describe('domain · errors · validation · invalidPositionError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidPositionError()).toEqual({
      category: 'validation',
      kind: 'invalid-position',
      code: 'SFL-VAL-POS-001',
      message: 'Posição inválida.',
      fieldErrors: {},
    });
  });
});
