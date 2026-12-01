// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { environmentByMode } from '@/composition/environment/environmentByMode';

describe('composition · environment · environmentByMode', () => {
  it('conhece os três ambientes, cada um pelo próprio nome', () => {
    expect([...environmentByMode.entries()]).toEqual([
      ['development', 'development'],
      ['production', 'production'],
      ['test', 'test'],
    ]);
  });

  it('não conhece o que herda de Object', () => {
    expect(environmentByMode.get('constructor')).toBeUndefined();
  });
});
