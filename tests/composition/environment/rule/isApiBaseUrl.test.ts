// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { isApiBaseUrl } from '@/composition/environment/rule/isApiBaseUrl';

describe('composition · environment · rule · isApiBaseUrl', () => {
  it.each(['http://localhost:3001', 'https://api.exemplo.com/v1', 'http://127.0.0.1:3001/'])(
    'aceita %s',
    (text) => {
      expect(isApiBaseUrl(text)).toBe(true);
    },
  );

  it.each(['undefined', '', 'ftp://x', 'http://[::', 'http://a b'])('recusa %j', (text) => {
    expect(isApiBaseUrl(text)).toBe(false);
  });
});
