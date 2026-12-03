import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { productionNameFrom } from '@/infrastructure/production/productionNameFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · production · productionNameFrom', () => {
  it('lê o texto como o nome, sem mudá-lo', () => {
    expect(outcomeOf(productionNameFrom('Renascer'))).toEqual({ value: 'Renascer' });
  });

  it.each([7, null, undefined, {}, '', '   '])(
    'devolve MalformedResponse para %j, que não é um nome',
    (value) => {
      expect(outcomeOf(productionNameFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
