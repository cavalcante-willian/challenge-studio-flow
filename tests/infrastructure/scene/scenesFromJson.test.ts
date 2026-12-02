import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { scenesFromJson } from '@/infrastructure/scene/scenesFromJson';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

const idsOf = (body: unknown): unknown => {
  const outcome = outcomeOf(scenesFromJson(body));
  return 'value' in outcome ? outcome.value.map(({ id }) => id) : outcome;
};

describe('infrastructure · scene · scenesFromJson', () => {
  it('lê uma lista de cenas, na mesma ordem', () => {
    const body = [aSceneJson({ id: 'b' }), aSceneJson({ id: 'a' }), aSceneJson({ id: 'c' })];
    expect(idsOf(body)).toEqual(['b', 'a', 'c']);
  });

  it('lê a lista vazia como nenhuma cena: uma coluna vazia não é erro', () => {
    expect(idsOf([])).toEqual([]);
  });

  it('não entrega a página pela metade quando uma cena é inválida', () => {
    const body = [aSceneJson({ id: 'a' }), aSceneJson({ id: '' }), aSceneJson({ id: 'c' })];
    expect(idsOf(body)).toEqual({ error: malformedResponseError() });
  });

  it.each([null, undefined, {}, aSceneJson(), 'texto', 3])(
    'recusa o corpo %j que não é uma lista',
    (body) => {
      expect(idsOf(body)).toEqual({ error: malformedResponseError() });
    },
  );
});
