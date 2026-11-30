import { describe, expect, it, vi } from 'vitest';

import { fromAbsence } from '@/domain/result/fromAbsence';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · result · fromAbsence', () => {
  it('devolve o valor quando ele existe', () => {
    expect(outcomeOf(fromAbsence('achei', () => 'não achei'))).toEqual({ value: 'achei' });
  });

  it.each([0, '', false])('trata %j como um valor que existe, e não como ausência', (value) => {
    expect(outcomeOf(fromAbsence(value, () => 'não achei'))).toEqual({ value });
  });

  it('devolve o erro montado quando o valor é undefined', () => {
    expect(outcomeOf(fromAbsence(undefined, () => 'não achei'))).toEqual({ error: 'não achei' });
  });

  it('só monta o erro quando ele é preciso', () => {
    const errorFor = vi.fn(() => 'não achei');
    fromAbsence('achei', errorFor);
    expect(errorFor).not.toHaveBeenCalled();
  });
});
