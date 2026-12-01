// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { parseApiUrl } from '@/composition/environment/parseApiUrl';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('composition · environment · parseApiUrl', () => {
  it('devolve a URL como veio', () => {
    expect(outcomeOf(parseApiUrl('http://localhost:3001'))).toEqual({
      value: 'http://localhost:3001',
    });
  });

  it.each([undefined, '', 'localhost:3001', 'ftp://x', 42, null])(
    'recusa %j, apontando o campo VITE_API_URL',
    (value) => {
      expect(outcomeOf(parseApiUrl(value))).toEqual({
        error: invalidEnvironmentError('VITE_API_URL'),
      });
    },
  );
});
