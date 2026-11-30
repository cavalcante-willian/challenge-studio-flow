import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { positionFrom } from '@/infrastructure/scene/positionFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · positionFrom', () => {
  it.each([0, 1024, 3072])('lê o número %i como a posição', (value) => {
    expect(outcomeOf(positionFrom(value))).toEqual({ value });
  });

  it.each([-1, 1.5, Number.NaN, '1024', null, undefined, {}])(
    'devolve MalformedResponse para %j, que não é uma posição',
    (value) => {
      expect(outcomeOf(positionFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
