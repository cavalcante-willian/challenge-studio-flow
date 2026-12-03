import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { allStepIds } from '@/domain/step/allStepIds';
import { stepFrom } from '@/infrastructure/scene/stepFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · stepFrom', () => {
  it.each(allStepIds)('lê o número %i como a etapa', (step) => {
    expect(outcomeOf(stepFrom(step))).toEqual({ value: step });
  });

  it.each([0, 6, -1, 1.5, '3', null, undefined, {}])(
    'devolve MalformedResponse para %j, que não é uma etapa',
    (value) => {
      expect(outcomeOf(stepFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
