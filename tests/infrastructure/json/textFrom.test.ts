import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { textFrom } from '@/infrastructure/json/textFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · json · textFrom', () => {
  it.each(['7', '', 'M2Rtau7'])('entrega o texto %j como veio', (text) => {
    expect(outcomeOf(textFrom(text))).toEqual({ value: text });
  });

  it.each([7, null, undefined, {}, [], true])('devolve MalformedResponse para %s', (value) => {
    expect(outcomeOf(textFrom(value))).toEqual({ error: malformedResponseError() });
  });
});
