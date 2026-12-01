import { describe, expect, it } from 'vitest';

import { hasHourInRange } from '@/domain/time/instant/rule/hasHourInRange';

describe('domain · time · instant · rule · hasHourInRange', () => {
  it.each(['00', '09', '12', '23'])('aceita a hora %s', (hour) => {
    expect(hasHourInRange(`2025-06-05T${hour}:00:00.000Z`)).toBe(true);
  });

  it.each(['24', '25', '99'])('recusa a hora %s', (hour) => {
    expect(hasHourInRange(`2025-06-05T${hour}:00:00.000Z`)).toBe(false);
  });
});
