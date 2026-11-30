import { describe, expect, it } from 'vitest';

import { invalidSceneIdError } from '@/domain/errors/validation/invalidSceneIdError';

describe('domain · errors · validation · invalidSceneIdError', () => {
  it('é um erro de validação com código e mensagem estáveis', () => {
    expect(invalidSceneIdError()).toEqual({
      category: 'validation',
      kind: 'invalid-scene-id',
      code: 'SFL-VAL-SCN-001',
      message: 'Identificador de cena inválido.',
      fieldErrors: {},
    });
  });
});
