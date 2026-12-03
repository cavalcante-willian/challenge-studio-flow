import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { productionIdFrom } from '@/infrastructure/production/productionIdFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · production · productionIdFrom', () => {
  it.each(['1', 'renascer'])('lê o texto %s como o id', (text) => {
    expect(outcomeOf(productionIdFrom(text))).toEqual({ value: text });
  });

  it.each([7, null, undefined, {}, '', '   '])(
    'devolve MalformedResponse para %j, que não é um id',
    (value) => {
      expect(outcomeOf(productionIdFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
