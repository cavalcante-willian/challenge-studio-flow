import { describe, expect, it } from 'vitest';

import { hasUniqueStepIds } from '@/domain/step/rule/hasUniqueStepIds';

import { aSteps } from '@tests/support/factories/aSteps';

describe('domain · step · rule · hasUniqueStepIds', () => {
  it('aceita etapas com ids diferentes', () => {
    expect(hasUniqueStepIds(aSteps())).toBe(true);
  });

  it('recusa duas etapas com o mesmo id, mesmo com nomes diferentes', () => {
    expect(
      hasUniqueStepIds([
        { id: 1, label: 'A', description: '' },
        { id: 1, label: 'B', description: '' },
      ]),
    ).toBe(false);
  });

  it('a lista vazia não repete nada', () => {
    expect(hasUniqueStepIds([])).toBe(true);
  });
});
