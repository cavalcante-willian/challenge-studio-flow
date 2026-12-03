import { describe, expect, it } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';

describe('domain · step · allStepIds', () => {
  it('lista as cinco etapas, em ordem', () => {
    expect(allStepIds).toEqual([1, 2, 3, 4, 5]);
  });
});
