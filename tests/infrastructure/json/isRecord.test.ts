import { describe, expect, it } from 'vitest';

import { isRecord } from '@/infrastructure/json/isRecord';

describe('infrastructure · json · isRecord', () => {
  it.each([{}, { id: '7' }, { a: { b: 1 } }])('aceita o objeto %j', (value) => {
    expect(isRecord(value)).toBe(true);
  });

  it.each([null, undefined, [], [1], 'texto', 3, true, () => ({}), new Date(0)])(
    'recusa o que não é um objeto simples (%s)',
    (value) => {
      expect(isRecord(value)).toBe(false);
    },
  );
});
