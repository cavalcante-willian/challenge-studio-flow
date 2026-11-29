import { describe, expect, it } from 'vitest';

import { monthLength } from '@/domain/time/calendarDate/monthLength';

describe('domain · time · calendarDate · monthLength', () => {
  it.each([1, 3, 5, 7, 8, 10, 12])('o mês %i tem 31 dias', (month) => {
    expect(monthLength(2025, month)).toBe(31);
  });

  it.each([4, 6, 9, 11])('o mês %i tem 30 dias', (month) => {
    expect(monthLength(2025, month)).toBe(30);
  });

  it('fevereiro tem 28 dias em ano comum', () => {
    expect(monthLength(2025, 2)).toBe(28);
    expect(monthLength(1900, 2)).toBe(28);
  });

  it('fevereiro tem 29 dias em ano bissexto', () => {
    expect(monthLength(2024, 2)).toBe(29);
    expect(monthLength(2000, 2)).toBe(29);
  });

  it('as medidas dos doze meses somam 365 dias num ano comum e 366 num bissexto', () => {
    const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const total = (year: number): number =>
      months.reduce((sum, month) => sum + monthLength(year, month), 0);
    expect([total(2025), total(2024)]).toEqual([365, 366]);
  });
});
