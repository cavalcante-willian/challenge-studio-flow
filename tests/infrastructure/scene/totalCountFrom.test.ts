import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { totalCountFrom } from '@/infrastructure/scene/totalCountFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · totalCountFrom', () => {
  it.each([
    ['0', 0],
    ['47', 47],
  ])('lê o cabeçalho %j como o total %d', (header, total) => {
    expect(outcomeOf(totalCountFrom(header))).toEqual({ value: total });
  });

  it('recusa o cabeçalho ausente: sem o total, o contador mentiria', () => {
    expect(outcomeOf(totalCountFrom(null))).toEqual({ error: malformedResponseError() });
  });

  it.each(['', '-3', '1.5', 'muitas', '9007199254740993'])(
    'recusa o cabeçalho %j com MalformedResponse',
    (header) => {
      expect(outcomeOf(totalCountFrom(header))).toEqual({ error: malformedResponseError() });
    },
  );
});
