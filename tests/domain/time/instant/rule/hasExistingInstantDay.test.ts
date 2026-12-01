import { describe, expect, it } from 'vitest';

import { hasExistingInstantDay } from '@/domain/time/instant/rule/hasExistingInstantDay';

describe('domain · time · instant · rule · hasExistingInstantDay', () => {
  it.each(['2025-06-05T10:00:00.000Z', '2024-02-29T10:00:00.000Z', '2025-12-31T10:00:00.000Z'])(
    'aceita %s, um dia que existe',
    (text) => {
      expect(hasExistingInstantDay(text)).toBe(true);
    },
  );

  it.each([
    '2025-02-30T10:00:00.000Z',
    '2025-02-29T10:00:00.000Z',
    '2025-04-31T10:00:00.000Z',
    '2025-13-01T10:00:00.000Z',
    '2025-00-10T10:00:00.000Z',
    '2025-06-00T10:00:00.000Z',
  ])('recusa %s, um dia que não existe', (text) => {
    expect(hasExistingInstantDay(text)).toBe(false);
  });
});
