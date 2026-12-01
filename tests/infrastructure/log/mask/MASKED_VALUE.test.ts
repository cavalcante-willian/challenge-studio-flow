// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { MASKED_VALUE } from '@/infrastructure/log/mask/MASKED_VALUE';

describe('infrastructure · log · mask · MASKED_VALUE', () => {
  it('é ***, o que fica no lugar de um valor sensível', () => {
    expect(MASKED_VALUE).toBe('***');
  });
});
