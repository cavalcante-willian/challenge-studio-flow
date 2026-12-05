import { describe, expect, it } from 'vitest';

import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';
import { parseStepId } from '@/domain/step/parseStepId';

import { aSteps } from '@tests/support/factories/aSteps';
import { outcomeOf } from '@tests/support/outcomeOf';

const steps = aSteps();

describe('domain · step · parseStepId', () => {
  it.each([1, 2, 3, 4, 5])('lê %i como a própria etapa da produção', (step) => {
    expect(outcomeOf(parseStepId(steps, step))).toEqual({ value: step });
  });

  it.each([0, 6, -1, 1.5, Number.NaN])('recusa %d com InvalidStepId', (value) => {
    expect(outcomeOf(parseStepId(steps, value))).toEqual({ error: invalidStepIdError() });
  });

  it('o que vale é a lista da produção: o id de outra produção é recusado', () => {
    const two = steps.slice(0, 2);
    expect([outcomeOf(parseStepId(two, 2)), outcomeOf(parseStepId(two, 3))]).toEqual([
      { value: 2 },
      { error: invalidStepIdError() },
    ]);
  });
});
