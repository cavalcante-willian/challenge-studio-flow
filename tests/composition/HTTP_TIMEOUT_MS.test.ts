// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { HTTP_TIMEOUT_MS } from '@/composition/HTTP_TIMEOUT_MS';

describe('composition · HTTP_TIMEOUT_MS', () => {
  it('é um prazo de dez segundos', () => {
    expect(HTTP_TIMEOUT_MS).toBe(10_000);
  });
});
