import { describe, expect, it } from 'vitest';

import { captureGlobalErrors } from '@/infrastructure/browser/captureGlobalErrors';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';

const installed = () => {
  const log = logRecorderFake();
  captureGlobalErrors(window, log);
  return log;
};

const rejection = (reason: unknown): Event =>
  Object.assign(new Event('unhandledrejection'), { reason });

describe('infrastructure · browser · captureGlobalErrors', () => {
  it('o erro que ninguém tratou vira `app.uncaught_error`, com o nome e a mensagem', () => {
    const log = installed();
    window.dispatchEvent(new ErrorEvent('error', { error: new RangeError('estourou') }));
    expect(log.events).toMatchObject([
      {
        level: 'critical',
        event: 'app.uncaught_error',
        fields: { errorName: 'RangeError', errorMessage: 'estourou' },
      },
    ]);
  });

  it('a promessa rejeitada que ninguém aguardou vira `app.unhandled_rejection`', () => {
    const log = installed();
    window.dispatchEvent(rejection('sem rede'));
    expect(log.events).toEqual([
      { level: 'critical', event: 'app.unhandled_rejection', fields: { thrown: 'sem rede' } },
    ]);
  });

  it('cada ocorrência é um evento, e só registra: não impede o evento de seguir', () => {
    const log = installed();
    const event = new ErrorEvent('error', { error: new Error('a'), cancelable: true });
    window.dispatchEvent(event);
    window.dispatchEvent(rejection(new Error('b')));
    expect(log.events.map(({ event: name }) => name)).toEqual([
      'app.uncaught_error',
      'app.unhandled_rejection',
    ]);
    expect(event.defaultPrevented).toBe(false);
  });
});
