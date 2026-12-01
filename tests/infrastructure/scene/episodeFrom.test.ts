import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { episodeFrom } from '@/infrastructure/scene/episodeFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · episodeFrom', () => {
  it.each([
    ['1', 1],
    ['10', 10],
  ])('lê o texto %j como o número %d', (text, number) => {
    expect(outcomeOf(episodeFrom(text))).toEqual({ value: number });
  });

  it.each([undefined, null, 1, '', '0', '1.5', 'um'])(
    'recusa %j com MalformedResponse: o contrato é um texto de inteiro positivo',
    (value) => {
      expect(outcomeOf(episodeFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
