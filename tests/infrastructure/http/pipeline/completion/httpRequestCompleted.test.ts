// @vitest-environment node
import { describe, expect, it } from 'vitest';

// editorconfig-checker-disable-next-line
import { httpRequestCompleted } from '@/infrastructure/http/pipeline/completion/httpRequestCompleted';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { anActionId } from '@tests/support/factories/anActionId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · completion · httpRequestCompleted', () => {
  it('registra o evento com o gesto, o método, o caminho, o status e a duração', () => {
    const log = logRecorderFake();
    httpRequestCompleted(log, anHttpRequest({ actionId: anActionId('g-1') }), 200, 23.7);
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'http.request_completed',
        fields: {
          actionId: 'g-1',
          method: 'PATCH',
          path: '/scenes/7',
          status: 200,
          durationMs: 23.7,
        },
      },
    ]);
  });

  it.each([200, 201, 400, 404, 422])('registra o status %i em info', (status) => {
    const log = logRecorderFake();
    httpRequestCompleted(log, anHttpRequest(), status, 1);
    expect(log.events[0]).toMatchObject({ level: 'info' });
  });

  it.each([500, 502, 503])('registra o status %i, falha do servidor, em error', (status) => {
    const log = logRecorderFake();
    httpRequestCompleted(log, anHttpRequest(), status, 1);
    expect(log.events[0]).toMatchObject({ level: 'error' });
  });

  it('não leva o corpo da requisição nem o da resposta', () => {
    const log = logRecorderFake();
    httpRequestCompleted(log, anHttpRequest({ body: { segredo: 'x' } }), 200, 1);
    expect(log.events.flatMap(({ fields }) => Object.keys(fields)).sort()).toEqual([
      'actionId',
      'durationMs',
      'method',
      'path',
      'status',
    ]);
  });
});
