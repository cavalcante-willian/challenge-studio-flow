// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { observeBody } from '@/infrastructure/http/pipeline/completion/observeBody';

import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { anExchange } from '@tests/support/factories/anExchange';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · http · pipeline · completion · observeBody', () => {
  it('registra http.request_failed (malformed) quando o corpo não era JSON', () => {
    vi.spyOn(performance, 'now').mockReturnValue(160);
    const log = logRecorderFake();
    observeBody(anExchange(log), failure(malformedResponseError()));
    expect(log.events).toEqual([
      {
        level: 'error',
        event: 'http.request_failed',
        fields: {
          actionId: 'gesto-1',
          method: 'PATCH',
          path: '/scenes/7',
          failureKind: 'malformed',
          durationMs: 60,
        },
      },
    ]);
  });

  it('não registra nada quando o corpo foi lido', () => {
    const log = logRecorderFake();
    observeBody(anExchange(log), success({ id: '7' }));
    expect(log.events).toEqual([]);
  });

  it('devolve o mesmo resultado, nos dois casos', () => {
    const log = logRecorderFake();
    const read = success<unknown, never>({ id: '7' });
    const malformed = failure<ReturnType<typeof malformedResponseError>, unknown>(
      malformedResponseError(),
    );
    expect(observeBody(anExchange(log), read)).toBe(read);
    expect(outcomeOf(observeBody(anExchange(log), malformed))).toEqual({
      error: malformedResponseError(),
    });
  });
});
