import { describe, expect, it } from 'vitest';

import { isAllowedMove } from '@/domain/scene/rule/isAllowedMove';

import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();
const ids = steps.map(({ id }) => id);

describe('domain · scene · rule · isAllowedMove', () => {
  it.each(ids)('permite ficar na etapa %i, inclusive na última', (step) => {
    expect(isAllowedMove({ steps, from: step, to: step })).toBe(true);
  });

  it.each([1, 2, 3, 4])('permite avançar da etapa %i para a seguinte', (from) => {
    expect(isAllowedMove({ steps, from, to: from + 1 })).toBe(true);
  });

  it('recusa pular etapa', () => {
    expect(isAllowedMove({ steps, from: 1, to: 3 })).toBe(false);
    expect(isAllowedMove({ steps, from: 2, to: 5 })).toBe(false);
  });

  it('recusa voltar etapa', () => {
    expect(isAllowedMove({ steps, from: 3, to: 2 })).toBe(false);
    expect(isAllowedMove({ steps, from: 5, to: 1 })).toBe(false);
  });

  it('recusa sair da última etapa', () => {
    expect(ids.filter((to) => isAllowedMove({ steps, from: 5, to }))).toEqual([5]);
  });

  it('o fluxo é o da produção: com duas etapas, a segunda é a última', () => {
    const two = steps.slice(0, 2);
    expect([
      isAllowedMove({ steps: two, from: 1, to: 2 }),
      isAllowedMove({ steps: two, from: 2, to: 3 }),
    ]).toEqual([true, false]);
  });
});
