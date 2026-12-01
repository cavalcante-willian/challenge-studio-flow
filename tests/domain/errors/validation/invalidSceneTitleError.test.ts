import { describe, expect, it } from 'vitest';

import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';

describe('domain · errors · validation · invalidSceneTitleError', () => {
  it('é um erro de validação preso ao campo `title`, com a mensagem que diz o limite', () => {
    const message = 'Informe um título de até 80 caracteres, sem caracteres de controle.';
    expect(invalidSceneTitleError()).toEqual({
      category: 'validation',
      kind: 'invalid-scene-title',
      code: 'SFL-VAL-TTL-001',
      message,
      fieldErrors: { title: [message] },
    });
  });
});
