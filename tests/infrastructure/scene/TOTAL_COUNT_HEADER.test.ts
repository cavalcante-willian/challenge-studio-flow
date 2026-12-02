import { describe, expect, it } from 'vitest';

import { TOTAL_COUNT_HEADER } from '@/infrastructure/scene/TOTAL_COUNT_HEADER';

describe('infrastructure · scene · TOTAL_COUNT_HEADER', () => {
  it('é o cabeçalho X-Total-Count', () => {
    expect(TOTAL_COUNT_HEADER).toBe('X-Total-Count');
  });
});
