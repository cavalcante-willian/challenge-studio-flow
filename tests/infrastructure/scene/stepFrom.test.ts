import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { stepFrom } from '@/infrastructure/scene/stepFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · stepFrom', () => {
  it.each([1, 2, 3, 6, 40])('lê o número %i como a etapa', (step) => {
    expect(outcomeOf(stepFrom(step))).toEqual({ value: step });
  });

  it.each([0, -1, 1.5, Number.NaN, '3', null, undefined, {}])(
    'devolve MalformedResponse para %j, que não é o id de uma etapa',
    (value) => {
      expect(outcomeOf(stepFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
