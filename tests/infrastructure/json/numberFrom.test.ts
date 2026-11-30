import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { numberFrom } from '@/infrastructure/json/numberFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · json · numberFrom', () => {
  it.each([0, 3, -1, 1.5])('entrega o número %d como veio', (value) => {
    expect(outcomeOf(numberFrom(value))).toEqual({ value });
  });

  it.each(['3', null, undefined, {}, [], true])('devolve MalformedResponse para %s', (value) => {
    expect(outcomeOf(numberFrom(value))).toEqual({ error: malformedResponseError() });
  });
});
