import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { productionsFromJson } from '@/infrastructure/production/productionsFromJson';

import { aProductionJson } from '@tests/support/factories/aProductionJson';
import { outcomeOf } from '@tests/support/outcomeOf';

const idsOf = (body: unknown): unknown => {
  const outcome = outcomeOf(productionsFromJson(body));
  return 'value' in outcome ? outcome.value.map(({ id }) => id) : outcome;
};

describe('infrastructure · production · productionsFromJson', () => {
  it('lê uma lista de produções, na mesma ordem', () => {
    const body = [aProductionJson({ id: 'b' }), aProductionJson({ id: 'a' })];
    expect(idsOf(body)).toEqual(['b', 'a']);
  });

  it('lê a lista vazia como nenhuma produção: não é erro', () => {
    expect(idsOf([])).toEqual([]);
  });

  it('não entrega a lista pela metade quando uma produção é inválida', () => {
    const body = [aProductionJson({ id: 'a' }), aProductionJson({ id: '' })];
    expect(idsOf(body)).toEqual({ error: malformedResponseError() });
  });

  it.each([null, undefined, {}, aProductionJson(), 'texto', 3])(
    'recusa o corpo %j que não é uma lista',
    (body) => {
      expect(idsOf(body)).toEqual({ error: malformedResponseError() });
    },
  );
});
