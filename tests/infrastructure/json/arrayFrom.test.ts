import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { arrayFrom } from '@/infrastructure/json/arrayFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · json · arrayFrom', () => {
  it.each([[[]], [[1, 'a', null]], [[{ id: '1' }]]])('lê a lista %j como veio', (list) => {
    expect(outcomeOf(arrayFrom(list))).toEqual({ value: list });
  });

  it.each([null, undefined, {}, 'texto', 3, { length: 0 }])(
    'recusa %j com MalformedResponse',
    (value) => {
      expect(outcomeOf(arrayFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
