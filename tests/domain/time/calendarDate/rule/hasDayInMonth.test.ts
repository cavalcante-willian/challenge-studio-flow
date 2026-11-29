import { describe, expect, it } from 'vitest';

import { hasDayInMonth } from '@/domain/time/calendarDate/rule/hasDayInMonth';

const exists = (year: number, month: number, day: number): boolean =>
  hasDayInMonth({ year, month, day });

describe('domain · time · calendarDate · rule · hasDayInMonth', () => {
  it('aceita o primeiro e o último dia de cada tamanho de mês', () => {
    expect([exists(2025, 1, 1), exists(2025, 1, 31), exists(2025, 4, 30)]).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('recusa o dia 0 e o dia depois do fim do mês', () => {
    expect([exists(2025, 1, 0), exists(2025, 1, 32), exists(2025, 4, 31)]).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('aceita 29 de fevereiro só em ano bissexto', () => {
    expect([exists(2024, 2, 29), exists(2025, 2, 29), exists(1900, 2, 29)]).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('recusa 30 de fevereiro mesmo em ano bissexto', () => {
    expect(exists(2024, 2, 30)).toBe(false);
  });
});
