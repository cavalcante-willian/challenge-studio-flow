import { describe, expect, it } from 'vitest';

import { invalidDescriptionError } from '@/domain/errors/validation/invalidDescriptionError';

describe('domain · errors · validation · invalidDescriptionError', () => {
  it('é um erro de validação preso ao campo `description`, com a mensagem que diz o limite', () => {
    const message =
      'A descrição pode ter até 500 caracteres, sem controle além da quebra de linha.';
    expect(invalidDescriptionError()).toEqual({
      category: 'validation',
      kind: 'invalid-description',
      code: 'SFL-VAL-DSC-001',
      message,
      fieldErrors: { description: [message] },
    });
  });
});
