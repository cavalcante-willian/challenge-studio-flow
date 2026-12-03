import { describe, expect, it } from 'vitest';

import { invalidEpisodeNumberError } from '@/domain/errors/validation/invalidEpisodeNumberError';
import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';
import { validationFailedError } from '@/domain/errors/validation/validationFailedError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { bothValid } from '@/domain/validation/bothValid';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · validation · bothValid', () => {
  it('traz os dois valores quando as duas validações valem', () => {
    expect(outcomeOf(bothValid(success('a'), success(2)))).toEqual({ value: ['a', 2] });
  });

  it('devolve o erro da primeira quando só ela falha', () => {
    const error = invalidSceneTitleError();
    expect(outcomeOf(bothValid(failure(error), success(2)))).toEqual({
      error: validationFailedError([error]),
    });
  });

  it('devolve o erro da segunda quando só ela falha', () => {
    const error = invalidEpisodeNumberError();
    expect(outcomeOf(bothValid(success('a'), failure(error)))).toEqual({
      error: validationFailedError([error]),
    });
  });

  it('não para na primeira que falha: junta os erros das duas, a primeira antes', () => {
    const first = invalidSceneTitleError();
    const second = invalidEpisodeNumberError();
    const outcome = outcomeOf(bothValid(failure(first), failure(second)));
    expect(outcome).toEqual({ error: validationFailedError([first, second]) });
    expect('error' in outcome && Object.keys(outcome.error.fieldErrors)).toEqual([
      'title',
      'episode',
    ]);
  });

  it('juntar o resultado com outro continua valendo: os erros se somam', () => {
    const title = invalidSceneTitleError();
    const episode = invalidEpisodeNumberError();
    const outcome = outcomeOf(
      bothValid(bothValid(failure(title), success('b')), bothValid(success('c'), failure(episode))),
    );
    expect('error' in outcome && Object.keys(outcome.error.fieldErrors)).toEqual([
      'title',
      'episode',
    ]);
  });
});
