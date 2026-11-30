import { describe, expect, it } from 'vitest';

import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';

describe('domain · errors · validation · invalidStepIdError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidStepIdError()).toEqual({
      category: 'validation',
      kind: 'invalid-step-id',
      code: 'SFL-VAL-STP-001',
      message: 'Etapa inválida.',
      fieldErrors: {},
    });
  });
});
