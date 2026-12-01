// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { typeNameOf } from '@/infrastructure/log/line/typeNameOf';

describe('infrastructure · log · line · typeNameOf', () => {
  it.each<[unknown, string]>([
    ['texto', 'string'],
    [7, 'number'],
    [true, 'boolean'],
    [undefined, 'undefined'],
    [null, 'null'],
    [{}, 'object'],
    [[], 'object'],
    [() => 1, 'function'],
  ])('dá o tipo de %j', (value, expected) => {
    expect(typeNameOf(value)).toBe(expected);
  });
});
