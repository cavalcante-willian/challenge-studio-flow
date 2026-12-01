import { describe, expect, it } from 'vitest';

import { ABSENT_VALUES } from '@/infrastructure/json/ABSENT_VALUES';

describe('infrastructure · json · ABSENT_VALUES', () => {
  it('são `undefined` e `null`, e nada mais', () => {
    expect(ABSENT_VALUES).toEqual([undefined, null]);
  });
});
