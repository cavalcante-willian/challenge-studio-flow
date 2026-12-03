import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { httpProductionFetcher } from '@/infrastructure/production/httpProductionFetcher';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { anActiveSignal } from '@tests/support/async/anActiveSignal';
import { aProductionJson } from '@tests/support/factories/aProductionJson';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anActionId } from '@tests/support/factories/anActionId';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · production · httpProductionFetcher', () => {
  it('envia um GET em /productions, sem consulta nem corpo, e o gesto da pessoa', async () => {
    const http = httpClientFake(() => success([]));
    await httpProductionFetcher(http).fetchAll(anActionId('g-9'), anActiveSignal());
    expect(http.requests).toMatchObject([
      { method: 'GET', path: '/productions', query: {}, body: undefined, actionId: 'g-9' },
    ]);
  });

  it('leva ao cliente o mesmo sinal de quem pediu, para a requisição poder parar', async () => {
    const http = httpClientFake(() => success([]));
    const signal = anActiveSignal();
    await httpProductionFetcher(http).fetchAll(anActionId(), signal);
    expect(http.requests.map((request) => request.signal)).toEqual([signal]);
  });

  it('devolve as produções lidas do corpo, na ordem em que vieram', async () => {
    const http = httpClientFake(() =>
      success([aProductionJson({ id: '2', name: 'B' }), aProductionJson({ id: '1', name: 'A' })]),
    );
    const outcome = outcomeOf(
      await httpProductionFetcher(http).fetchAll(anActionId(), anActiveSignal()),
    );
    expect('value' in outcome && outcome.value.map(({ name }) => name)).toEqual(['B', 'A']);
  });

  it('diz que um 404 é um status inesperado: uma listagem não tem recurso que suma', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpProductionFetcher(http).fetchAll(anActionId(), anActiveSignal());
    expect(outcomeOf(result)).toEqual({ error: unexpectedStatusError(404) });
  });

  it('estreita a falha de recurso que sumiu, que o tipo admite, para 404 inesperado', async () => {
    const http = httpClientFake(() => failure(sceneNotFoundError(aSceneId('7'))));
    const result = await httpProductionFetcher(http).fetchAll(anActionId(), anActiveSignal());
    expect(outcomeOf(result)).toEqual({ error: unexpectedStatusError(404) });
  });

  it('devolve MalformedResponse quando o corpo não é uma lista de produções', async () => {
    const http = httpClientFake(() => success([aProductionJson({ name: '' })]));
    const result = await httpProductionFetcher(http).fetchAll(anActionId(), anActiveSignal());
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
  });

  it.each([networkFailureError(), unexpectedStatusError(500), malformedResponseError()])(
    'repassa a falha do cliente HTTP como veio (%s)',
    async (error) => {
      const http = httpClientFake(() => failure(error));
      const result = await httpProductionFetcher(http).fetchAll(anActionId(), anActiveSignal());
      expect(outcomeOf(result)).toEqual({ error });
    },
  );
});
