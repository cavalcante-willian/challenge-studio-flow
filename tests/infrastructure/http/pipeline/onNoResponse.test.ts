// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { onNoResponse } from '@/infrastructure/http/pipeline/onNoResponse';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { anExchange } from '@tests/support/factories/anExchange';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · http · pipeline · onNoResponse', () => {
  it.each(['network', 'timeout'] as const)(
    'registra a falha %s com a duração e devolve NetworkFailure',
    async (failureKind) => {
      vi.spyOn(performance, 'now').mockReturnValue(5100);
      const log = logRecorderFake();
      const result = await onNoResponse(anExchange(log), {
        failure: networkFailureError(),
        failureKind,
      });
      expect(outcomeOf(result)).toEqual({ error: networkFailureError() });
      expect(log.events).toEqual([
        {
          level: 'error',
          event: 'http.request_failed',
          fields: {
            actionId: 'gesto-1',
            method: 'PATCH',
            path: '/scenes/7',
            failureKind,
            durationMs: 5000,
          },
        },
      ]);
    },
  );

  it('registra o cancelamento como cancelado, e não como falha, e devolve a falha', async () => {
    vi.spyOn(performance, 'now').mockReturnValue(5100);
    const log = logRecorderFake();
    const result = await onNoResponse(anExchange(log), {
      failure: networkFailureError(),
      failureKind: 'cancelled',
    });
    expect(outcomeOf(result)).toEqual({ error: networkFailureError() });
    expect(log.events).toEqual([
      {
        level: 'debug',
        event: 'http.request_superseded',
        fields: { actionId: 'gesto-1', method: 'PATCH', path: '/scenes/7', durationMs: 5000 },
      },
    ]);
  });

  it('não registra a conclusão de uma resposta que não houve', async () => {
    const log = logRecorderFake();
    await onNoResponse(anExchange(log), {
      failure: networkFailureError(),
      failureKind: 'network',
    });
    expect(log.events.map(({ event }) => event)).toEqual(['http.request_failed']);
  });
});
