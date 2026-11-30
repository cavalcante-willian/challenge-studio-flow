// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { send } from '@/infrastructure/http/pipeline/transport/send';

import { fetcherFake } from '@tests/fakes/fetcherFake';
import { jsonResponse } from '@tests/support/http/responses';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · http · pipeline · transport · send', () => {
  it('entrega a URL e as opções ao fetcher e devolve a resposta como veio', async () => {
    const response = jsonResponse({ ok: true });
    const fetcher = fetcherFake(() => Promise.resolve(response));
    const result = await send(fetcher, 'http://api/x', { method: 'PATCH' });
    expect(outcomeOf(result)).toEqual({ value: response });
    expect(fetcher.calls).toEqual([{ url: 'http://api/x', init: { method: 'PATCH' } }]);
  });

  it('não olha o status: uma resposta de erro também é uma resposta', async () => {
    const fetcher = fetcherFake(() => Promise.resolve(new Response('x', { status: 500 })));
    const result = await send(fetcher, 'http://api/x', {});
    expect(outcomeOf(result)).toMatchObject({ value: { status: 500 } });
  });

  it('converte a rede que falha em falha de transporte, sem lançar', async () => {
    const fetcher = fetcherFake(() => Promise.reject(new TypeError('Failed to fetch')));
    const result = await send(fetcher, 'http://api/x', {});
    expect(outcomeOf(result)).toEqual({
      error: { failure: networkFailureError(), failureKind: 'network' },
    });
  });

  it('marca como timeout quando o prazo estoura', async () => {
    const fetcher = fetcherFake(() => Promise.reject(new DOMException('prazo', 'TimeoutError')));
    const result = await send(fetcher, 'http://api/x', {});
    expect(outcomeOf(result)).toMatchObject({ error: { failureKind: 'timeout' } });
  });
});
