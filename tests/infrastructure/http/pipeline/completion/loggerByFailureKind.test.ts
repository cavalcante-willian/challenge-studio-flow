// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { loggerByFailureKind } from '@/infrastructure/http/pipeline/completion/loggerByFailureKind';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · completion · loggerByFailureKind', () => {
  it.each(['network', 'timeout'] as const)(
    'registra a falha %s como http.request_failed, em error',
    (failureKind) => {
      const log = logRecorderFake();
      loggerByFailureKind[failureKind](log, anHttpRequest(), 40);
      expect(log.events).toMatchObject([
        { level: 'error', event: 'http.request_failed', fields: { failureKind, durationMs: 40 } },
      ]);
    },
  );

  it('registra o cancelamento como http.request_superseded, em debug', () => {
    const log = logRecorderFake();
    loggerByFailureKind.cancelled(log, anHttpRequest(), 40);
    expect(log.events).toMatchObject([
      { level: 'debug', event: 'http.request_superseded', fields: { durationMs: 40 } },
    ]);
  });

  it('tem uma entrada por tipo de falha de transporte, e nenhuma a mais', () => {
    expect(Object.keys(loggerByFailureKind).sort()).toEqual(['cancelled', 'network', 'timeout']);
  });
});
