// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { LEVEL_WIDTH } from '@/infrastructure/log/line/LEVEL_WIDTH';

describe('infrastructure · log · line · LEVEL_WIDTH', () => {
  it('é 8, a largura do maior nível previsto', () => {
    expect(LEVEL_WIDTH).toBe(8);
  });
});
