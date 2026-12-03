import { describe, expect, it } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';
import { stepLabels } from '@/domain/step/stepLabels';

describe('domain · step · stepLabels', () => {
  it('dá o nome de cada etapa, na ordem do fluxo', () => {
    expect(allStepIds.map((step) => stepLabels[step])).toEqual([
      'Roteirizado',
      'Em pré-produção',
      'Em gravação',
      'Em pós-produção',
      'Finalizado',
    ]);
  });

  it('não repete nome entre etapas', () => {
    expect(new Set(Object.values(stepLabels)).size).toBe(allStepIds.length);
  });
});
