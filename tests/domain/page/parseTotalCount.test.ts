import { describe, expect, it } from 'vitest';

import { invalidTotalCountError } from '@/domain/errors/validation/invalidTotalCountError';
import { parseTotalCount } from '@/domain/page/parseTotalCount';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · page · parseTotalCount', () => {
  it.each([0, 1, 100, 12345])(
    'lê %d como o próprio total: uma coluna vazia tem total zero',
    (value) => {
      expect(outcomeOf(parseTotalCount(value))).toEqual({ value });
    },
  );

  it.each([-1, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER + 1])(
    'recusa %d com InvalidTotalCount',
    (value) => {
      expect(outcomeOf(parseTotalCount(value))).toEqual({ error: invalidTotalCountError() });
    },
  );
});
