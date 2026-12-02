// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { onResponse } from '@/infrastructure/http/pipeline/onResponse';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anExchange } from '@tests/support/factories/anExchange';
import { htmlResponse, jsonResponse, jsonResponseWithHeaders } from '@tests/support/http/responses';
import { outcomeOf } from '@tests/support/outcomeOf';

const eventsOf = (log: ReturnType<typeof logRecorderFake>): string[] =>
  log.events.map(({ event }) => event);

describe('infrastructure · http · pipeline · onResponse', () => {
  it('registra a conclusão e entrega o corpo quando a resposta é de sucesso', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(123);
    const log = logRecorderFake();
    const result = await onResponse(anExchange(log), jsonResponse({ id: '7', step: 3 }));
    const outcome = outcomeOf(result);
    expect('value' in outcome && outcome.value.body).toEqual({ id: '7', step: 3 });
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'http.request_completed',
        fields: {
          actionId: 'gesto-1',
          method: 'PATCH',
          path: '/scenes/7',
          status: 200,
          durationMs: 23,
        },
      },
    ]);
  });

  it('entrega a leitura dos cabeçalhos junto do corpo', async () => {
    const log = logRecorderFake();
    const response = jsonResponseWithHeaders([], { 'X-Total-Count': '12' });
    const outcome = outcomeOf(await onResponse(anExchange(log), response));
    expect('value' in outcome && outcome.value.header('X-Total-Count')).toBe('12');
  });

  it('classifica o 404 pelo que a rota diz, e registra a conclusão em info', async () => {
    const log = logRecorderFake();
    const result = await onResponse(anExchange(log), jsonResponse({}, 404));
    expect(outcomeOf(result)).toEqual({ error: sceneNotFoundError(aSceneId('7')) });
    expect(log.events).toMatchObject([{ level: 'info', event: 'http.request_completed' }]);
  });

  it('classifica um 500 em HTML pelo status, sem ler o corpo, e registra em error', async () => {
    const log = logRecorderFake();
    const response = htmlResponse(500);
    const result = await onResponse(anExchange(log), response);
    expect(outcomeOf(result)).toEqual({ error: unexpectedStatusError(500) });
    expect(response.bodyUsed).toBe(false);
    expect(log.events).toMatchObject([{ level: 'error', event: 'http.request_completed' }]);
  });

  it('registra a conclusão e depois a falha quando o corpo de sucesso não é JSON', async () => {
    const log = logRecorderFake();
    const result = await onResponse(anExchange(log), htmlResponse(200));
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
    expect(eventsOf(log)).toEqual(['http.request_completed', 'http.request_failed']);
    expect(log.events[1]?.fields).toMatchObject({ failureKind: 'malformed' });
  });

  it('não leva o corpo da resposta para o log', async () => {
    const log = logRecorderFake();
    await onResponse(anExchange(log), htmlResponse(500));
    expect(JSON.stringify(log.events)).not.toContain('/srv/api');
  });
});
