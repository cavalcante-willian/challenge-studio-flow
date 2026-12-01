import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · json · optionalTextFrom', () => {
  it.each(['', 'texto', ' '])('lê o texto %j como veio', (text) => {
    expect(outcomeOf(optionalTextFrom(text))).toEqual({ value: text });
  });

  it.each([undefined, null])('lê %s como o texto vazio', (value) => {
    expect(outcomeOf(optionalTextFrom(value))).toEqual({ value: '' });
  });

  it.each([0, 5, false, true, [], {}])('recusa %j com MalformedResponse', (value) => {
    expect(outcomeOf(optionalTextFrom(value))).toEqual({ error: malformedResponseError() });
  });
});
