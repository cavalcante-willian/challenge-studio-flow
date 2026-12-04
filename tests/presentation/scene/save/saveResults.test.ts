import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';
import { validationFailedError } from '@/domain/errors/validation/validationFailedError';
import { saveResults } from '@/presentation/scene/save/saveResults';

describe('presentation · scene · save · saveResults', () => {
  it('gravou é um desfecho sem dados', () => {
    expect(saveResults.saved).toEqual({ kind: 'saved' });
  });

  it('o domínio recusou leva os erros de campo, e só eles', () => {
    const invalid = validationFailedError([invalidSceneTitleError()]);
    expect(saveResults.invalid(invalid)).toEqual({
      kind: 'invalid',
      fieldErrors: invalid.fieldErrors,
    });
  });

  it('uma gravação que falhou leva a mensagem do erro, em português, e só ela', () => {
    const error = networkFailureError();
    expect(saveResults.failed(error)).toEqual({ kind: 'failed', message: error.message });
  });
});
