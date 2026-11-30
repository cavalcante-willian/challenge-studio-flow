import { describe, expect, it } from 'vitest';

import { isLeapYear } from '@/domain/time/calendarDate/rule/isLeapYear';

describe('domain · time · calendarDate · rule · isLeapYear', () => {
  it.each([2024, 2028, 1996])('o ano %i, múltiplo de 4 e não de 100, é bissexto', (year) => {
    expect(isLeapYear(year)).toBe(true);
  });

  it.each([1600, 2000, 2400])('o ano %i, múltiplo de 400, é bissexto', (year) => {
    expect(isLeapYear(year)).toBe(true);
  });

  it.each([1900, 2100, 2200])('o ano %i, múltiplo de 100 e não de 400, não é bissexto', (year) => {
    expect(isLeapYear(year)).toBe(false);
  });

  it.each([2023, 2025, 2026])('o ano %i, que não é múltiplo de 4, não é bissexto', (year) => {
    expect(isLeapYear(year)).toBe(false);
  });
});
