// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { OMITTED_VALUE } from '@/infrastructure/log/line/OMITTED_VALUE';

describe('infrastructure · log · line · OMITTED_VALUE', () => {
  it('é [omitted], o que fica no lugar de um valor que não é simples', () => {
    expect(OMITTED_VALUE).toBe('[omitted]');
  });
});
