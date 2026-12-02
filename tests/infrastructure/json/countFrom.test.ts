import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { countFrom } from '@/infrastructure/json/countFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · json · countFrom', () => {
  it.each([
    ['0', 0],
    ['47', 47],
    ['007', 7],
  ])('lê o texto %j como o número %d', (text, number) => {
    expect(outcomeOf(countFrom(text))).toEqual({ value: number });
  });

  it.each(['', ' ', '-1', '1.5', '1e3', 'dez'])(
    'recusa %j com MalformedResponse: o vazio não vira zero',
    (text) => {
      expect(outcomeOf(countFrom(text))).toEqual({ error: malformedResponseError() });
    },
  );
});
