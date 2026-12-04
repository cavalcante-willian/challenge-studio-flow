import { describe, expect, it } from 'vitest';

import { stepOptionsOf } from '@/presentation/scene/form/stepOptionsOf';

describe('presentation · scene · form · stepOptionsOf', () => {
  it('oferece a etapa atual e a seguinte, e mais nenhuma', () => {
    expect(stepOptionsOf(2)).toEqual([
      { value: '2', label: 'Em pré-produção' },
      { value: '3', label: 'Em gravação' },
    ]);
  });

  it('a etapa atual vem primeiro', () => {
    expect(stepOptionsOf(1).map(({ value }) => value)).toEqual(['1', '2']);
  });

  it('uma cena na última etapa só tem a atual: não há para onde avançar', () => {
    expect(stepOptionsOf(5)).toEqual([{ value: '5', label: 'Finalizado' }]);
  });
});
