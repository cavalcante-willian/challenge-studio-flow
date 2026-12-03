import { describe, expect, it } from 'vitest';

import { FIRST_STEP } from '@/domain/step/FIRST_STEP';
import { allStepIds } from '@/domain/step/allStepIds';

describe('domain · step · FIRST_STEP', () => {
  it('é a etapa 1, a cena roteirizada', () => {
    expect(FIRST_STEP).toBe(1);
  });

  it('é a primeira da lista das etapas, em ordem', () => {
    expect(allStepIds[0]).toBe(FIRST_STEP);
  });
});
