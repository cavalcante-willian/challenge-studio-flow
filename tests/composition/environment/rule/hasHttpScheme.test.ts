// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { hasHttpScheme } from '@/composition/environment/rule/hasHttpScheme';

describe('composition · environment · rule · hasHttpScheme', () => {
  it.each(['http://localhost:3001', 'https://api.exemplo.com/v1'])('aceita %s', (text) => {
    expect(hasHttpScheme(text)).toBe(true);
  });

  it.each(['', 'undefined', 'localhost:3001', 'ftp://x', 'http://', 'http:// x', '//api.x'])(
    'recusa %j',
    (text) => {
      expect(hasHttpScheme(text)).toBe(false);
    },
  );
});
