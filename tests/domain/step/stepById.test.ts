import { describe, expect, it } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';
import { stepById } from '@/domain/step/stepById';

describe('domain · step · stepById', () => {
  it.each(allStepIds)('acha a etapa %i pelo número', (step) => {
    expect(stepById.get(step)).toBe(step);
  });

  it.each([0, 6, -1, 1.5, Number.NaN])('não acha o número %d', (value) => {
    expect(stepById.get(value)).toBeUndefined();
  });

  it('tem uma entrada para cada etapa, e nenhuma a mais', () => {
    expect([...stepById.keys()]).toEqual([...allStepIds]);
  });
});
