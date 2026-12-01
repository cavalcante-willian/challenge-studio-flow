import { describe, expect, it } from 'vitest';

import { hasMinuteInRange } from '@/domain/time/instant/rule/hasMinuteInRange';

describe('domain · time · instant · rule · hasMinuteInRange', () => {
  it.each(['00', '30', '59'])('aceita o minuto %s', (minute) => {
    expect(hasMinuteInRange(`2025-06-05T10:${minute}:00.000Z`)).toBe(true);
  });

  it.each(['60', '61', '99'])('recusa o minuto %s', (minute) => {
    expect(hasMinuteInRange(`2025-06-05T10:${minute}:00.000Z`)).toBe(false);
  });
});
