import { describe, expect, it } from 'vitest';

import { invalidPageSizeError } from '@/domain/errors/validation/invalidPageSizeError';
import { parsePageSize } from '@/domain/page/parsePageSize';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · page · parsePageSize', () => {
  it.each([1, 20, 100])('lê %d como o próprio tamanho', (value) => {
    expect(outcomeOf(parsePageSize(value))).toEqual({ value });
  });

  it.each([0, -1, 1.5, 101, 5000])(
    'recusa %d com InvalidPageSize: acima do teto é erro, e não um corte em silêncio',
    (value) => {
      expect(outcomeOf(parsePageSize(value))).toEqual({ error: invalidPageSizeError() });
    },
  );
});
