import { describe, expect, it } from 'vitest';

import { POSITION_STEP } from '@/domain/scene/position/POSITION_STEP';

describe('domain · scene · position · POSITION_STEP', () => {
  it('é 1024, o espaçamento entre as posições de uma coluna', () => {
    expect(POSITION_STEP).toBe(1024);
  });
});
