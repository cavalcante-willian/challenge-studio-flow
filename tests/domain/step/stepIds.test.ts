import { describe, expect, it } from 'vitest';

import { stepIds } from '@/domain/step/stepIds';

describe('domain · step · stepIds', () => {
  it('lista as cinco etapas, em ordem', () => {
    expect(stepIds).toEqual([1, 2, 3, 4, 5]);
  });
});
