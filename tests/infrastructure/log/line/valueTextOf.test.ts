// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { valueTextOf } from '@/infrastructure/log/line/valueTextOf';

describe('infrastructure · log · line · valueTextOf', () => {
  it.each<[unknown, string]>([
    ['texto', 'texto'],
    ['', ''],
    [7, '7'],
    [0, '0'],
    [23.7, '23.7'],
    [true, 'true'],
    [false, 'false'],
    [null, 'null'],
    [undefined, 'undefined'],
  ])('escreve o valor simples %j como texto', (value, expected) => {
    expect(valueTextOf(value)).toBe(expected);
  });

  it.each<[string, unknown]>([
    ['um objeto', { id: '7', token: 'abc' }],
    ['uma lista', [1, 2]],
    ['uma função', () => 1],
    ['um erro', new Error('falhou')],
    ['uma data', new Date(0)],
    ['um símbolo', Symbol('x')],
    ['um bigint', BigInt(1)],
  ])('retém %s, para o log não levar o que ninguém previu', (_name, value) => {
    expect(valueTextOf(value)).toBe('[omitted]');
  });
});
