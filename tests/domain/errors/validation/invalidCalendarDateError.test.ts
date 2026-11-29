import { describe, expect, it } from 'vitest';

import { invalidCalendarDateError } from '@/domain/errors/validation/invalidCalendarDateError';

describe('domain · errors · validation · invalidCalendarDateError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidCalendarDateError()).toEqual({
      category: 'validation',
      kind: 'invalid-calendar-date',
      code: 'SFL-VAL-DAT-001',
      message: 'Informe uma data válida.',
      fieldErrors: {},
    });
  });
});
