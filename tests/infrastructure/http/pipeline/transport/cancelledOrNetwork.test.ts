// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { cancelledOrNetwork } from '@/infrastructure/http/pipeline/transport/cancelledOrNetwork';

describe('infrastructure · http · pipeline · transport · cancelledOrNetwork', () => {
  it('diz cancelled para o cancelamento de quem pediu', () => {
    expect(cancelledOrNetwork(new DOMException('cancelado', 'AbortError'))).toBe('cancelled');
  });

  it.each([new TypeError('Failed to fetch'), 'caiu', null, undefined])(
    'diz network para qualquer outra coisa lançada (%s)',
    (thrown) => {
      expect(cancelledOrNetwork(thrown)).toBe('network');
    },
  );
});
