import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { recordFrom } from '@/infrastructure/json/recordFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · json · recordFrom', () => {
  it('entrega o objeto como veio', () => {
    expect(outcomeOf(recordFrom({ id: '7' }))).toEqual({ value: { id: '7' } });
  });

  it.each([null, undefined, [], 'texto', 3])('devolve MalformedResponse para %s', (value) => {
    expect(outcomeOf(recordFrom(value))).toEqual({ error: malformedResponseError() });
  });
});
