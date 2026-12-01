import { describe, expect, it } from 'vitest';

import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';

describe('domain · errors · validation · invalidEnvironmentError', () => {
  it('é um erro de validação com código e mensagem estáveis, preso ao campo recusado', () => {
    expect(invalidEnvironmentError('VITE_API_URL')).toEqual({
      category: 'validation',
      kind: 'invalid-environment',
      code: 'SFL-VAL-ENV-001',
      message: 'Configuração do ambiente inválida.',
      fieldErrors: { VITE_API_URL: ['Ausente ou malformada.'] },
    });
  });
});
