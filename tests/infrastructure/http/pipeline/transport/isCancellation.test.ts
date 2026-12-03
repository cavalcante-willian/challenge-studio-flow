// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { isCancellation } from '@/infrastructure/http/pipeline/transport/isCancellation';

describe('infrastructure · http · pipeline · transport · isCancellation', () => {
  it('reconhece o motivo que o AbortController.abort() dá', () => {
    const controller = new AbortController();
    controller.abort();
    expect(isCancellation(controller.signal.reason)).toBe(true);
  });

  it('reconhece um DOMException AbortError', () => {
    expect(isCancellation(new DOMException('cancelado', 'AbortError'))).toBe(true);
  });

  it.each([
    ['uma falha de rede', new TypeError('Failed to fetch')],
    ['um prazo estourado', new DOMException('prazo', 'TimeoutError')],
    ['um texto', 'AbortError'],
    ['um objeto solto', { name: 'AbortError' }],
    ['null', null],
    ['undefined', undefined],
  ])('não toma %s por cancelamento', (_what, thrown) => {
    expect(isCancellation(thrown)).toBe(false);
  });
});
