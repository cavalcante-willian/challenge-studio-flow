import { describe, expect, it } from 'vitest';

import { firstStepOf } from '@/domain/step/firstStepOf';

import { aSteps } from '@tests/support/factories/aSteps';

describe('domain · step · firstStepOf', () => {
  it('é o id da primeira etapa do fluxo', () => {
    expect(firstStepOf(aSteps())).toBe(1);
  });

  it('é a primeira da lista, e não a de menor id', () => {
    expect(
      firstStepOf([
        { id: 30, label: 'Primeira', description: '' },
        { id: 10, label: 'Segunda', description: '' },
      ]),
    ).toBe(30);
  });
});
