import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { httpSceneFetcher } from '@/infrastructure/scene/httpSceneFetcher';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';
import { anActionId } from '@tests/support/factories/anActionId';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · httpSceneFetcher', () => {
  it('envia um GET em /scenes com a consulta, sem corpo, e o gesto da pessoa', async () => {
    const http = httpClientFake(() => success([]), { 'X-Total-Count': '0' });
    await httpSceneFetcher(http).fetchPage(aScenePageQuery({ step: 4 }), anActionId('g-8'));
    expect(http.requests).toMatchObject([
      {
        method: 'GET',
        path: '/scenes',
        query: { step: '4', _sort: 'position,id', _order: 'asc,asc', _page: '1', _limit: '20' },
        body: undefined,
        actionId: 'g-8',
      },
    ]);
  });

  it('devolve a página lida do corpo, com o total do cabeçalho', async () => {
    const body = [aSceneJson({ id: '1' }), aSceneJson({ id: '2' })];
    const http = httpClientFake(() => success(body), { 'X-Total-Count': '47' });
    const result = await httpSceneFetcher(http).fetchPage(aScenePageQuery(), anActionId());
    const outcome = outcomeOf(result);
    expect('value' in outcome && [outcome.value.scenes.length, outcome.value.total]).toEqual([
      2, 47,
    ]);
  });

  it('diz que um 404 é um status inesperado: uma listagem não tem recurso que suma', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpSceneFetcher(http).fetchPage(aScenePageQuery(), anActionId());
    expect(outcomeOf(result)).toEqual({ error: unexpectedStatusError(404) });
  });

  it('devolve MalformedResponse quando falta o cabeçalho de total', async () => {
    const http = httpClientFake(() => success([aSceneJson()]));
    const result = await httpSceneFetcher(http).fetchPage(aScenePageQuery(), anActionId());
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
  });

  it.each([networkFailureError(), unexpectedStatusError(500), malformedResponseError()])(
    'repassa a falha do cliente HTTP como veio (%s)',
    async (error) => {
      const http = httpClientFake(() => failure(error));
      const result = await httpSceneFetcher(http).fetchPage(aScenePageQuery(), anActionId());
      expect(outcomeOf(result)).toEqual({ error });
    },
  );
});
