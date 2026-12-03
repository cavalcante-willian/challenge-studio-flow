// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { createHttpClient } from '@/infrastructure/http/pipeline/createHttpClient';

import { fetcherFake } from '@tests/fakes/fetcherFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anActionId } from '@tests/support/factories/anActionId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';
import { htmlResponse, jsonResponse, jsonResponseWithHeaders } from '@tests/support/http/responses';
import { outcomeOf } from '@tests/support/outcomeOf';

const BODY = { id: '7', step: 3, position: 2048 };

const setup = (reply: Parameters<typeof fetcherFake>[0]) => {
  const fetcher = fetcherFake(reply);
  const log = logRecorderFake();
  const client = createHttpClient({
    baseUrl: 'http://localhost:3001',
    timeoutMs: 5000,
    fetcher,
    log,
  });
  return { fetcher, log, client };
};

const eventsOf = (log: ReturnType<typeof logRecorderFake>): string[] =>
  log.events.map(({ event }) => event);

describe('infrastructure · http · pipeline · createHttpClient', () => {
  describe('a requisição que sai', () => {
    it('monta a URL da base e da rota, e leva verbo, cabeçalhos e corpo em JSON', async () => {
      const { fetcher, client } = setup(() => Promise.resolve(jsonResponse(BODY)));
      await client.request(anHttpRequest({ actionId: anActionId('g-9') }));
      expect(fetcher.calls.map(({ url }) => url)).toEqual(['http://localhost:3001/scenes/7']);
      expect(fetcher.calls.map(({ init }) => init)).toMatchObject([
        {
          method: 'PATCH',
          body: '{"step":3,"position":2048}',
          credentials: 'omit',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Request-Id': 'g-9',
          },
        },
      ]);
    });

    it('numa leitura, leva a consulta na URL e não envia corpo nem formato de corpo', async () => {
      const { fetcher, client } = setup(() => Promise.resolve(jsonResponse([])));
      await client.request(
        anHttpRequest({
          method: 'GET',
          path: '/scenes',
          query: { step: '2', _page: '1' },
          body: undefined,
        }),
      );
      expect(fetcher.calls.map(({ url }) => url)).toEqual([
        'http://localhost:3001/scenes?step=2&_page=1',
      ]);
      const inits = fetcher.calls.map(({ init }) => init);
      expect(inits).toMatchObject([{ method: 'GET', body: undefined }]);
      expect(inits.map(({ headers }) => headers)).not.toContainEqual(
        expect.objectContaining({ 'Content-Type': expect.anything() as unknown }),
      );
    });

    it('num `POST`, envia o corpo em JSON e trata o 201 como sucesso, com o corpo', async () => {
      const { fetcher, client } = setup(() => Promise.resolve(jsonResponse(BODY, 201)));
      const result = await client.request(
        anHttpRequest({ method: 'POST', path: '/scenes', body: BODY }),
      );
      expect(fetcher.calls.map(({ url, init }) => [url, init.method, init.body])).toEqual([
        ['http://localhost:3001/scenes', 'POST', JSON.stringify(BODY)],
      ]);
      expect('value' in outcomeOf(result) && outcomeOf(result)).toMatchObject({
        value: { body: BODY },
      });
    });

    it('põe um prazo em toda requisição', async () => {
      const { fetcher, client } = setup(() => Promise.resolve(jsonResponse(BODY)));
      await client.request(anHttpRequest());
      expect(fetcher.calls[0]?.init.signal).toBeInstanceOf(AbortSignal);
    });
  });

  describe('a resposta', () => {
    it('devolve o corpo como unknown quando o servidor responde 200', async () => {
      const { client } = setup(() => Promise.resolve(jsonResponse(BODY)));
      const outcome = outcomeOf(await client.request(anHttpRequest()));
      expect('value' in outcome && outcome.value.body).toEqual(BODY);
    });

    it('deixa ler um cabeçalho da resposta, e um que não veio é null', async () => {
      const response = jsonResponseWithHeaders([], { 'X-Total-Count': '47' });
      const { client } = setup(() => Promise.resolve(response));
      const outcome = outcomeOf(await client.request(anHttpRequest()));
      expect(
        'value' in outcome && [
          outcome.value.header('X-Total-Count'),
          outcome.value.header('X-Outro'),
        ],
      ).toEqual(['47', null]);
    });

    it('devolve o que a rota diz que o 404 significa', async () => {
      const { client } = setup(() => Promise.resolve(jsonResponse({}, 404)));
      expect(outcomeOf(await client.request(anHttpRequest()))).toEqual({
        error: sceneNotFoundError(aSceneId('7')),
      });
    });

    it('classifica um 500 em HTML pelo status, e não como corpo malformado', async () => {
      const { client } = setup(() => Promise.resolve(htmlResponse(500)));
      expect(outcomeOf(await client.request(anHttpRequest()))).toEqual({
        error: unexpectedStatusError(500),
      });
    });

    it('classifica um 400 em HTML como status inesperado', async () => {
      const { client } = setup(() => Promise.resolve(htmlResponse(400)));
      expect(outcomeOf(await client.request(anHttpRequest()))).toEqual({
        error: unexpectedStatusError(400),
      });
    });

    it('devolve MalformedResponse quando o sucesso não traz JSON', async () => {
      const { client } = setup(() => Promise.resolve(htmlResponse(200)));
      expect(outcomeOf(await client.request(anHttpRequest()))).toEqual({
        error: malformedResponseError(),
      });
    });
  });

  describe('quando não há resposta', () => {
    it('converte a rede que falha em NetworkFailure, sem lançar', async () => {
      const { client } = setup(() => Promise.reject(new TypeError('Failed to fetch')));
      expect(outcomeOf(await client.request(anHttpRequest()))).toEqual({
        error: networkFailureError(),
      });
    });

    it('converte o prazo estourado em NetworkFailure', async () => {
      const { client } = setup(() => Promise.reject(new DOMException('prazo', 'TimeoutError')));
      expect(outcomeOf(await client.request(anHttpRequest()))).toEqual({
        error: networkFailureError(),
      });
    });

    it.each([
      ['a rede falha', () => Promise.reject(new TypeError('x'))],
      ['o status é 500', () => Promise.resolve(htmlResponse(500))],
      ['o corpo é malformado', () => Promise.resolve(htmlResponse(200))],
    ])('nunca rejeita a promessa quando %s', async (_when, reply) => {
      const { client } = setup(reply);
      await expect(client.request(anHttpRequest())).resolves.toBeDefined();
    });
  });

  describe('o log', () => {
    it('registra só a conclusão quando tudo corre bem, com a duração medida', async () => {
      vi.spyOn(performance, 'now').mockReturnValueOnce(1000).mockReturnValue(1050);
      const { log, client } = setup(() => Promise.resolve(jsonResponse(BODY)));
      await client.request(anHttpRequest({ actionId: anActionId('g-3') }));
      expect(log.events).toEqual([
        {
          level: 'info',
          event: 'http.request_completed',
          fields: {
            actionId: 'g-3',
            method: 'PATCH',
            path: '/scenes/7',
            status: 200,
            durationMs: 50,
          },
        },
      ]);
    });

    it('registra a conclusão em error quando o servidor falha', async () => {
      const { log, client } = setup(() => Promise.resolve(htmlResponse(503)));
      await client.request(anHttpRequest());
      expect(log.events).toMatchObject([
        { level: 'error', event: 'http.request_completed', fields: { status: 503 } },
      ]);
    });

    it('registra o cancelamento de quem pediu como cancelado, e não como falha', async () => {
      const controller = new AbortController();
      const { fetcher, log, client } = setup(({ init }) =>
        Promise.reject(init.signal?.reason as Error),
      );
      controller.abort();
      const result = await client.request(anHttpRequest({ signal: controller.signal }));
      expect(outcomeOf(result)).toEqual({ error: networkFailureError() });
      expect(fetcher.calls.map(({ init }) => init.signal?.aborted)).toEqual([true]);
      expect(eventsOf(log)).toEqual(['http.request_superseded']);
    });

    it('registra só a falha quando a rede não responde, como network ou timeout', async () => {
      const network = setup(() => Promise.reject(new TypeError('x')));
      await network.client.request(anHttpRequest());
      const timeout = setup(() => Promise.reject(new DOMException('p', 'TimeoutError')));
      await timeout.client.request(anHttpRequest());
      expect(eventsOf(network.log)).toEqual(['http.request_failed']);
      expect(network.log.events.map(({ fields }) => fields.failureKind)).toEqual(['network']);
      expect(timeout.log.events.map(({ fields }) => fields.failureKind)).toEqual(['timeout']);
    });

    it('registra a conclusão e depois a falha quando o corpo de sucesso é malformado', async () => {
      const { log, client } = setup(() => Promise.resolve(htmlResponse(200)));
      await client.request(anHttpRequest());
      expect(eventsOf(log)).toEqual(['http.request_completed', 'http.request_failed']);
    });

    it('nunca leva o corpo da requisição nem o da resposta para o log', async () => {
      const { log, client } = setup(() => Promise.resolve(htmlResponse(500)));
      await client.request(anHttpRequest({ body: { segredo: 'abc123' } }));
      const logged = JSON.stringify(log.events);
      expect(logged).not.toContain('abc123');
      expect(logged).not.toContain('/srv/api');
    });
  });
});
