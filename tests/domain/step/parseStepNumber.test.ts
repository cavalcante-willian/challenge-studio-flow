import { describe, expect, it } from 'vitest';

import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';
import { parseStepNumber } from '@/domain/step/parseStepNumber';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · step · parseStepNumber', () => {
  it.each([1, 2, 5, 6, 40])('lê %i como o id de uma etapa, sem saber de que produção', (value) => {
    expect(outcomeOf(parseStepNumber(value))).toEqual({ value });
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'recusa %d com InvalidStepId',
    (value) => {
      expect(outcomeOf(parseStepNumber(value))).toEqual({ error: invalidStepIdError() });
    },
  );
});
