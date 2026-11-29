import { describe, expect, it } from 'vitest';

import { isNotInThePast } from '@/domain/scene/rule/isNotInThePast';

import { aCalendarDate } from '@tests/support/factories/aCalendarDate';

const check = (date: string, today: string): boolean =>
  isNotInThePast({ date: aCalendarDate(date), today: aCalendarDate(today) });

describe('domain · scene · rule · isNotInThePast', () => {
  it('aceita a data de hoje', () => {
    expect(check('2025-06-15', '2025-06-15')).toBe(true);
  });

  it('aceita uma data futura, mesmo de outro mês ou ano', () => {
    expect(check('2025-06-16', '2025-06-15')).toBe(true);
    expect(check('2025-07-01', '2025-06-15')).toBe(true);
    expect(check('2026-01-01', '2025-12-31')).toBe(true);
  });

  it('recusa uma data de ontem, de outro mês ou de outro ano', () => {
    expect(check('2025-06-14', '2025-06-15')).toBe(false);
    expect(check('2025-05-31', '2025-06-01')).toBe(false);
    expect(check('2024-12-31', '2025-01-01')).toBe(false);
  });

  it('compara dia por dia, sem depender do número de dígitos', () => {
    expect(check('2025-10-01', '2025-09-30')).toBe(true);
    expect(check('2025-09-30', '2025-10-01')).toBe(false);
  });
});
