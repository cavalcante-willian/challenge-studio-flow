// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { httpRequestFailed } from '@/infrastructure/http/pipeline/completion/httpRequestFailed';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { anActionId } from '@tests/support/factories/anActionId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · completion · httpRequestFailed', () => {
  it('registra o evento em error, com o gesto, o método, o caminho, a falha e a duração', () => {
    const log = logRecorderFake();
    httpRequestFailed(log, anHttpRequest({ actionId: anActionId('g-2') }), 'timeout', 5000.2);
    expect(log.events).toEqual([
      {
        level: 'error',
        event: 'http.request_failed',
        fields: {
          actionId: 'g-2',
          method: 'PATCH',
          path: '/scenes/7',
          failureKind: 'timeout',
          durationMs: 5000.2,
        },
      },
    ]);
  });

  it.each(['network', 'timeout', 'malformed'] as const)('registra a falha %s', (failureKind) => {
    const log = logRecorderFake();
    httpRequestFailed(log, anHttpRequest(), failureKind, 1);
    expect(log.events[0]?.fields).toMatchObject({ failureKind });
  });

  it('não leva a causa técnica nem o corpo', () => {
    const log = logRecorderFake();
    httpRequestFailed(log, anHttpRequest({ body: { segredo: 'x' } }), 'network', 1);
    expect(JSON.stringify(log.events)).not.toContain('segredo');
  });
});
