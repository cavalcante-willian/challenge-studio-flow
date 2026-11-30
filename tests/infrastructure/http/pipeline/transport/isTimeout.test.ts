// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { isTimeout } from '@/infrastructure/http/pipeline/transport/isTimeout';

describe('infrastructure · http · pipeline · transport · isTimeout', () => {
  it('reconhece o motivo que o AbortSignal.timeout dá', async () => {
    const signal = AbortSignal.timeout(1);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(isTimeout(signal.reason)).toBe(true);
  });

  it('reconhece um DOMException TimeoutError', () => {
    expect(isTimeout(new DOMException('prazo', 'TimeoutError'))).toBe(true);
  });

  it.each([
    ['uma falha de rede', new TypeError('Failed to fetch')],
    ['um cancelamento', new DOMException('cancelado', 'AbortError')],
    ['um texto', 'TimeoutError'],
    ['um objeto solto', { name: 'TimeoutError' }],
    ['null', null],
    ['undefined', undefined],
  ])('não toma %s por prazo estourado', (_what, thrown) => {
    expect(isTimeout(thrown)).toBe(false);
  });
});
