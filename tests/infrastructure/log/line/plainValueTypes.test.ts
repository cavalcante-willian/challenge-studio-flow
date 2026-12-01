// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { plainValueTypes } from '@/infrastructure/log/line/plainValueTypes';

describe('infrastructure · log · line · plainValueTypes', () => {
  it('são os tipos simples: texto, número, booleano, undefined e null', () => {
    expect([...plainValueTypes].sort()).toEqual([
      'boolean',
      'null',
      'number',
      'string',
      'undefined',
    ]);
  });
});
