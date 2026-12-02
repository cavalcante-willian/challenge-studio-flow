import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';
import { scenePageFrom } from '@/infrastructure/scene/scenePageFrom';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

const success = (body: unknown, total: string | null): HttpSuccess => ({
  body,
  header: (name) => (name === 'X-Total-Count' ? total : null),
});

const summaryOf = (response: HttpSuccess): unknown => {
  const outcome = outcomeOf(scenePageFrom(response));
  return 'value' in outcome
    ? { ids: outcome.value.scenes.map(({ id }) => id), total: outcome.value.total }
    : outcome;
};

describe('infrastructure · scene · scenePageFrom', () => {
  it('lê as cenas do corpo e o total do cabeçalho', () => {
    const body = [aSceneJson({ id: '1' }), aSceneJson({ id: '2' })];
    expect(summaryOf(success(body, '47'))).toEqual({ ids: ['1', '2'], total: 47 });
  });

  it('lê uma coluna vazia: nenhuma cena e total zero', () => {
    expect(summaryOf(success([], '0'))).toEqual({ ids: [], total: 0 });
  });

  it('o total não vem do tamanho da página: uma página de 2 de 47 diz 47', () => {
    expect(summaryOf(success([aSceneJson(), aSceneJson({ id: '8' })], '47'))).toMatchObject({
      total: 47,
    });
  });

  it.each([
    ['sem o cabeçalho de total', success([aSceneJson()], null)],
    ['com o total que não é número', success([aSceneJson()], 'muitas')],
    ['com o corpo que não é lista', success(aSceneJson(), '1')],
    ['com uma cena inválida', success([aSceneJson({ id: '' })], '1')],
  ])('devolve MalformedResponse quando a resposta vem %s', (_what, response) => {
    expect(summaryOf(response)).toEqual({ error: malformedResponseError() });
  });
});
