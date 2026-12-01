import { describe, expect, it } from 'vitest';

import { hasInstantFormat } from '@/domain/time/instant/rule/hasInstantFormat';

describe('domain · time · instant · rule · hasInstantFormat', () => {
  it.each(['2025-06-05T23:23:13.281Z', '0001-01-01T00:00:00.000Z'])('aceita %s', (text) => {
    expect(hasInstantFormat(text)).toBe(true);
  });

  it.each([
    '',
    '2025-06-05',
    '2025-06-05T23:23:13Z',
    '2025-06-05T23:23:13.28Z',
    '2025-06-05T23:23:13.281',
    '2025-06-05T23:23:13.281z',
    '2025-06-05T23:23:13.281-03:00',
    '2025-06-05 23:23:13.281Z',
    '2025-6-5T23:23:13.281Z',
    ' 2025-06-05T23:23:13.281Z',
    '2025-06-05T23:23:13.281Z\n',
  ])('recusa %j', (text) => {
    expect(hasInstantFormat(text)).toBe(false);
  });
});
