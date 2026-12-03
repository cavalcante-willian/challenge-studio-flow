// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { toTransportFailure } from '@/infrastructure/http/pipeline/transport/toTransportFailure';

describe('infrastructure · http · pipeline · transport · toTransportFailure', () => {
  it('converte o prazo estourado em NetworkFailure, marcado como timeout', () => {
    expect(toTransportFailure(new DOMException('prazo', 'TimeoutError'))).toEqual({
      failure: networkFailureError(),
      failureKind: 'timeout',
    });
  });

  it('converte o cancelamento de quem pediu em NetworkFailure, marcado como cancelled', () => {
    expect(toTransportFailure(new DOMException('cancelado', 'AbortError'))).toEqual({
      failure: networkFailureError(),
      failureKind: 'cancelled',
    });
  });

  it.each([new TypeError('Failed to fetch'), 'caiu', null, undefined])(
    'converte qualquer outra coisa lançada em NetworkFailure, marcado como network (%s)',
    (thrown) => {
      expect(toTransportFailure(thrown)).toEqual({
        failure: networkFailureError(),
        failureKind: 'network',
      });
    },
  );

  it('não leva a causa técnica para o erro de domínio', () => {
    const { failure } = toTransportFailure(new TypeError('connect ECONNREFUSED 10.0.0.5:3001'));
    expect(JSON.stringify(failure)).not.toContain('ECONNREFUSED');
  });
});
