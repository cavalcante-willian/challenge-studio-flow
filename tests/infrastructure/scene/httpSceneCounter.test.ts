import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { httpSceneCounter } from '@/infrastructure/scene/httpSceneCounter';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { anActiveSignal } from '@tests/support/async/anActiveSignal';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { anActionId } from '@tests/support/factories/anActionId';
import { outcomeOf } from '@tests/support/outcomeOf';

const PRODUCTION = aProductionId('3');

describe('infrastructure · scene · httpSceneCounter', () => {
  it('envia um GET em /scenes só com a produção e uma página de uma cena', async () => {
    const http = httpClientFake(() => success([]), { 'X-Total-Count': '0' });
    await httpSceneCounter(http).count(PRODUCTION, anActionId('g-9'), anActiveSignal());
    expect(http.requests).toMatchObject([
      {
        method: 'GET',
        path: '/scenes',
        query: { productionId: '3', _page: '1', _limit: '1' },
        body: undefined,
        actionId: 'g-9',
      },
    ]);
  });

  it('leva ao cliente o mesmo sinal de quem pediu, para a requisição poder parar', async () => {
    const http = httpClientFake(() => success([]), { 'X-Total-Count': '0' });
    const signal = anActiveSignal();
    await httpSceneCounter(http).count(PRODUCTION, anActionId(), signal);
    expect(http.requests.map((request) => request.signal)).toEqual([signal]);
  });

  it('devolve o total do cabeçalho, e não o tamanho do corpo', async () => {
    const http = httpClientFake(() => success([aSceneJson()]), { 'X-Total-Count': '47' });
    const result = await httpSceneCounter(http).count(PRODUCTION, anActionId(), anActiveSignal());
    expect(outcomeOf(result)).toEqual({ value: 47 });
  });

  it('devolve MalformedResponse quando falta o cabeçalho de total', async () => {
    const http = httpClientFake(() => success([aSceneJson()]));
    const result = await httpSceneCounter(http).count(PRODUCTION, anActionId(), anActiveSignal());
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
  });

  it('diz que um 404 é um status inesperado: uma contagem não tem recurso que suma', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpSceneCounter(http).count(PRODUCTION, anActionId(), anActiveSignal());
    expect(outcomeOf(result)).toEqual({ error: unexpectedStatusError(404) });
  });

  it.each([networkFailureError(), unexpectedStatusError(500)])(
    'repassa a falha do cliente HTTP como veio (%s)',
    async (error) => {
      const http = httpClientFake(() => failure(error));
      const result = await httpSceneCounter(http).count(PRODUCTION, anActionId(), anActiveSignal());
      expect(outcomeOf(result)).toEqual({ error });
    },
  );
});
