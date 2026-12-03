import { describe, expect, it } from 'vitest';

import { invalidProductionIdError } from '@/domain/errors/validation/invalidProductionIdError';
import { parseProductionId } from '@/domain/production/id/parseProductionId';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · production · id · parseProductionId', () => {
  it.each(['1', 'renascer', '20355dae-487d-419f-83c0-246845d83d84'])(
    'lê %s como o próprio id',
    (text) => {
      expect(outcomeOf(parseProductionId(text))).toEqual({ value: text });
    },
  );

  it.each(['', '   '])('recusa %j com InvalidProductionId', (text) => {
    expect(outcomeOf(parseProductionId(text))).toEqual({ error: invalidProductionIdError() });
  });
});
