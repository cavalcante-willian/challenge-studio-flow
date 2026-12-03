import { describe, expect, it } from 'vitest';

import { invalidEpisodeNumberError } from '@/domain/errors/validation/invalidEpisodeNumberError';
import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';
import { validationFailedError } from '@/domain/errors/validation/validationFailedError';

describe('domain · errors · validation · validationFailedError', () => {
  it('é um erro de validação, com a mensagem geral e o código do formulário', () => {
    expect(validationFailedError([])).toEqual({
      category: 'validation',
      kind: 'validation-failed',
      code: 'SFL-VAL-FRM-001',
      message: 'Corrija os campos indicados.',
      fieldErrors: {},
    });
  });

  it('junta os `fieldErrors` de todos os erros, cada mensagem no seu campo', () => {
    const title = invalidSceneTitleError();
    const episode = invalidEpisodeNumberError();
    expect(validationFailedError([title, episode]).fieldErrors).toEqual({
      title: title.fieldErrors.title,
      episode: episode.fieldErrors.episode,
    });
  });

  it('junta também um erro que já é de formulário, para as validações se somarem', () => {
    const inner = validationFailedError([invalidSceneTitleError()]);
    const outer = validationFailedError([inner, invalidEpisodeNumberError()]);
    expect(Object.keys(outer.fieldErrors)).toEqual(['title', 'episode']);
  });

  it('não repete nenhum valor digitado: a mensagem é a mesma qualquer que seja o erro', () => {
    const one = validationFailedError([invalidSceneTitleError()]);
    const other = validationFailedError([invalidEpisodeNumberError()]);
    expect(one.message).toBe(other.message);
  });
});
