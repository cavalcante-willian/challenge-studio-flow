import { describe, expect, it } from 'vitest';

import { recordDateInPastError } from '@/domain/errors/validation/recordDateInPastError';

describe('domain · errors · validation · recordDateInPastError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(recordDateInPastError()).toMatchObject({
      category: 'validation',
      kind: 'record-date-in-past',
      code: 'SFL-VAL-DAT-002',
      message: 'A data de gravação não pode ser anterior a hoje.',
    });
  });

  it('prende a mesma mensagem ao campo recordDate', () => {
    const error = recordDateInPastError();
    expect(error.fieldErrors).toEqual({ recordDate: [error.message] });
  });
});
