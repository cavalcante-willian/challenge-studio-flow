import { describe, expect, it, vi } from 'vitest';

import { type Rule } from '@/domain/rule/Rule';
import { allOf } from '@/domain/rule/allOf';

const isPositive: Rule<number> = (value) => value > 0;
const isEven: Rule<number> = (value) => value % 2 === 0;

describe('domain · rule · allOf', () => {
  it('é atendida quando todas as regras são', () => {
    expect(allOf([isPositive, isEven])(4)).toBe(true);
  });

  it('não é atendida quando uma das regras falha', () => {
    expect(allOf([isPositive, isEven])(3)).toBe(false);
    expect(allOf([isPositive, isEven])(-2)).toBe(false);
  });

  it('sem regras, é atendida', () => {
    expect(allOf<number>([])(1)).toBe(true);
  });

  it('para na primeira regra que falha', () => {
    const second = vi.fn<Rule<number>>(() => true);
    allOf([isPositive, second])(-1);
    expect(second).not.toHaveBeenCalled();
  });
});
