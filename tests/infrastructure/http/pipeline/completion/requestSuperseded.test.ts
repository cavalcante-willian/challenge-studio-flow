// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { requestSuperseded } from '@/infrastructure/http/pipeline/completion/requestSuperseded';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { anActionId } from '@tests/support/factories/anActionId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · completion · requestSuperseded', () => {
  it('registra http.request_superseded em debug, com o gesto, a rota e a duração', () => {
    const log = logRecorderFake();
    requestSuperseded(log, anHttpRequest({ actionId: anActionId('g-3') }), 120);
    expect(log.events).toEqual([
      {
        level: 'debug',
        event: 'http.request_superseded',
        fields: { actionId: 'g-3', method: 'PATCH', path: '/scenes/7', durationMs: 120 },
      },
    ]);
  });

  it('não é um evento de erro: ser superado não é falha', () => {
    const log = logRecorderFake();
    requestSuperseded(log, anHttpRequest(), 1);
    expect(log.events.map(({ level }) => level)).toEqual(['debug']);
  });

  it('não leva a query nem o corpo ao log', () => {
    const log = logRecorderFake();
    requestSuperseded(
      log,
      anHttpRequest({ query: { token: 'segredo' }, body: { x: 'segredo' } }),
      1,
    );
    expect(JSON.stringify(log.events)).not.toContain('segredo');
  });
});
