// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { sinksByEnvironment } from '@/composition/sinksByEnvironment';

describe('composition · sinksByEnvironment', () => {
  it('tem um destino no desenvolvimento e em produção, e nenhum nos testes', () => {
    expect(Object.entries(sinksByEnvironment).map(([name, sinks]) => [name, sinks.length])).toEqual(
      [
        ['development', 1],
        ['production', 1],
        ['test', 0],
      ],
    );
  });
});
