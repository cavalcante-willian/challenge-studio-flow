import { describe, expect, it } from 'vitest';

import { invalidPageNumberError } from '@/domain/errors/validation/invalidPageNumberError';
import { parsePageNumber } from '@/domain/page/parsePageNumber';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · page · parsePageNumber', () => {
  it.each([1, 2, 50])('lê %d como a própria página', (value) => {
    expect(outcomeOf(parsePageNumber(value))).toEqual({ value });
  });

  it.each([0, -3, 2.5, Number.NaN])('recusa %d com InvalidPageNumber', (value) => {
    expect(outcomeOf(parsePageNumber(value))).toEqual({ error: invalidPageNumberError() });
  });
});
