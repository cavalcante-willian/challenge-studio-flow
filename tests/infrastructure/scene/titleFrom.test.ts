import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { titleFrom } from '@/infrastructure/scene/titleFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · titleFrom', () => {
  it('lê o título e tira os espaços das pontas', () => {
    expect(outcomeOf(titleFrom('  A Chegada '))).toEqual({ value: 'A Chegada' });
  });

  it.each([undefined, null, 5, '', '   ', 'a'.repeat(81), 'a\tb'])(
    'recusa %j com MalformedResponse',
    (value) => {
      expect(outcomeOf(titleFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
