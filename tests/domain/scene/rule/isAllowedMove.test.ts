import { describe, expect, it } from 'vitest';

import { isAllowedMove } from '@/domain/scene/rule/isAllowedMove';
import { allStepIds } from '@/domain/step/allStepIds';

describe('domain · scene · rule · isAllowedMove', () => {
  it.each(allStepIds)('permite ficar na etapa %i, inclusive na última', (step) => {
    expect(isAllowedMove({ from: step, to: step })).toBe(true);
  });

  it.each([1, 2, 3, 4] as const)('permite avançar da etapa %i para a seguinte', (from) => {
    expect(isAllowedMove({ from, to: (from + 1) as 2 | 3 | 4 | 5 })).toBe(true);
  });

  it('recusa pular etapa', () => {
    expect(isAllowedMove({ from: 1, to: 3 })).toBe(false);
    expect(isAllowedMove({ from: 2, to: 5 })).toBe(false);
  });

  it('recusa voltar etapa', () => {
    expect(isAllowedMove({ from: 3, to: 2 })).toBe(false);
    expect(isAllowedMove({ from: 5, to: 1 })).toBe(false);
  });

  it('recusa sair da última etapa', () => {
    expect(allStepIds.filter((to) => isAllowedMove({ from: 5, to }))).toEqual([5]);
  });
});
