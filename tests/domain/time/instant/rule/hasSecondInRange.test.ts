import { describe, expect, it } from 'vitest';

import { hasSecondInRange } from '@/domain/time/instant/rule/hasSecondInRange';

describe('domain · time · instant · rule · hasSecondInRange', () => {
  it.each(['00', '30', '59'])('aceita o segundo %s', (second) => {
    expect(hasSecondInRange(`2025-06-05T10:00:${second}.000Z`)).toBe(true);
  });

  it.each(['60', '61', '99'])('recusa o segundo %s', (second) => {
    expect(hasSecondInRange(`2025-06-05T10:00:${second}.000Z`)).toBe(false);
  });
});
