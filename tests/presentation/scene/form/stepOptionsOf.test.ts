import { describe, expect, it } from 'vitest';

import { stepOptionsOf } from '@/presentation/scene/form/stepOptionsOf';

import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();

describe('presentation · scene · form · stepOptionsOf', () => {
  it('oferece a etapa atual e a seguinte, e mais nenhuma', () => {
    expect(stepOptionsOf(steps, 2)).toEqual([
      { value: '2', label: 'Em pré-produção' },
      { value: '3', label: 'Em gravação' },
    ]);
  });

  it('a etapa atual vem primeiro', () => {
    expect(stepOptionsOf(steps, 1).map(({ value }) => value)).toEqual(['1', '2']);
  });

  it('uma cena na última etapa só tem a atual: não há para onde avançar', () => {
    expect(stepOptionsOf(steps, 5)).toEqual([{ value: '5', label: 'Finalizado' }]);
  });

  it('os nomes são os que a produção deu às etapas', () => {
    const renamed = [
      { id: 1, label: 'Ideia', description: '' },
      { id: 2, label: 'No ar', description: '' },
    ];
    expect(stepOptionsOf(renamed, 1)).toEqual([
      { value: '1', label: 'Ideia' },
      { value: '2', label: 'No ar' },
    ]);
  });

  it('sai na ordem do fluxo, com ids fora de ordem', () => {
    const shuffled = [
      { id: 30, label: 'A', description: '' },
      { id: 10, label: 'B', description: '' },
    ];
    expect(stepOptionsOf(shuffled, 30).map(({ value }) => value)).toEqual(['30', '10']);
  });
});
