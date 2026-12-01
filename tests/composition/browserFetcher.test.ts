// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { browserFetcher } from '@/composition/browserFetcher';

describe('composition · browserFetcher', () => {
  it('chama o `fetch` global com a URL e as opções, e devolve a resposta dele', async () => {
    const response = new Response('{}');
    const fetchSpy = vi.fn(() => Promise.resolve(response));
    vi.stubGlobal('fetch', fetchSpy);
    const init = { method: 'GET' };
    const received = await browserFetcher('http://api.test/scenes', init);
    vi.unstubAllGlobals();
    expect({ received, calls: fetchSpy.mock.calls }).toEqual({
      received: response,
      calls: [['http://api.test/scenes', init]],
    });
  });
});
