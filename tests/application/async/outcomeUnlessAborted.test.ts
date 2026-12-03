import { describe, expect, it } from 'vitest';

import { outcomeUnlessAborted } from '@/application/async/outcomeUnlessAborted';

describe('application · async · outcomeUnlessAborted', () => {
  it('diz que o pedido terminou, com o valor, quando o sinal não foi abortado', () => {
    const controller = new AbortController();
    expect(outcomeUnlessAborted(controller.signal, 'valor')).toEqual({
      kind: 'completed',
      value: 'valor',
    });
  });

  it('diz que o pedido foi superado, sem o valor, quando o sinal foi abortado', () => {
    const controller = new AbortController();
    controller.abort();
    expect(outcomeUnlessAborted(controller.signal, 'valor')).toEqual({ kind: 'superseded' });
  });
});
