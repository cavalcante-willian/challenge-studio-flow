import { describe, expect, it } from 'vitest';

import { invalidRecordLocationError } from '@/domain/errors/validation/invalidRecordLocationError';

describe('domain · errors · validation · invalidRecordLocationError', () => {
  it('é um erro de validação preso ao campo `recordLocation`, com a mensagem do limite', () => {
    const message = 'O local pode ter até 80 caracteres, sem caracteres de controle.';
    expect(invalidRecordLocationError()).toEqual({
      category: 'validation',
      kind: 'invalid-record-location',
      code: 'SFL-VAL-LOC-001',
      message,
      fieldErrors: { recordLocation: [message] },
    });
  });
});
