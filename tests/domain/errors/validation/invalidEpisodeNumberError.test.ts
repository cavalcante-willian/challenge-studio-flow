import { describe, expect, it } from 'vitest';

import { invalidEpisodeNumberError } from '@/domain/errors/validation/invalidEpisodeNumberError';

describe('domain · errors · validation · invalidEpisodeNumberError', () => {
  it('é um erro de validação preso ao campo `episode`', () => {
    const message = 'Informe o episódio como um número inteiro positivo.';
    expect(invalidEpisodeNumberError()).toEqual({
      category: 'validation',
      kind: 'invalid-episode-number',
      code: 'SFL-VAL-EPI-001',
      message,
      fieldErrors: { episode: [message] },
    });
  });
});
