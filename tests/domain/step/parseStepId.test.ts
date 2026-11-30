import { describe, expect, it } from 'vitest';

import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';
import { parseStepId } from '@/domain/step/parseStepId';
import { stepIds } from '@/domain/step/stepIds';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · step · parseStepId', () => {
  it.each(stepIds)('lê %i como a própria etapa', (step) => {
    expect(outcomeOf(parseStepId(step))).toEqual({ value: step });
  });

  it.each([0, 6, -1, 1.5, Number.NaN])('recusa %d com InvalidStepId', (value) => {
    expect(outcomeOf(parseStepId(value))).toEqual({ error: invalidStepIdError() });
  });
});
