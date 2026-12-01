// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { deliver } from '@/infrastructure/log/recorder/deliver';

import { logSinkFake } from '@tests/fakes/logSinkFake';

describe('infrastructure · log · recorder · deliver', () => {
  it('entrega o nível e a linha ao destino', () => {
    const sink = logSinkFake();
    deliver(sink, 'warn', 'a linha');
    expect(sink.written).toEqual([{ level: 'warn', line: 'a linha' }]);
  });

  it('não lança quando o destino falha: o registro não derruba o gesto', () => {
    const failing = {
      write: () => {
        throw new Error('o destino caiu');
      },
    };
    expect(() => deliver(failing, 'error', 'a linha')).not.toThrow();
  });
});
