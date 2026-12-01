import { describe, expect, it } from 'vitest';

import { invalidInstantError } from '@/domain/errors/validation/invalidInstantError';
import { parseInstant } from '@/domain/time/instant/parseInstant';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · time · instant · parseInstant', () => {
  it.each([
    '2025-06-05T23:23:13.281Z',
    '1970-01-01T00:00:00.000Z',
    '2024-02-29T23:59:59.999Z',
    '2026-11-27T15:25:46.276Z',
  ])('lê %s como o próprio instante', (text) => {
    expect(outcomeOf(parseInstant(text))).toEqual({ value: text });
  });

  it.each([
    '',
    '2025-06-05',
    '2025-06-05T23:23:13Z',
    '2025-06-05T23:23:13.281',
    '2025-06-05T23:23:13.281+03:00',
    '2025-06-05 23:23:13.281Z',
    '2025-6-5T23:23:13.281Z',
    '2025-02-30T10:00:00.000Z',
    '2025-13-01T10:00:00.000Z',
    '2025-06-05T24:00:00.000Z',
    '2025-06-05T23:60:00.000Z',
    '2025-06-05T23:59:60.000Z',
  ])('recusa %j com InvalidInstant', (text) => {
    expect(outcomeOf(parseInstant(text))).toEqual({ error: invalidInstantError() });
  });
});
