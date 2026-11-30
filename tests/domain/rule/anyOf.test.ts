import { describe, expect, it, vi } from 'vitest';

import { type Rule } from '@/domain/rule/Rule';
import { anyOf } from '@/domain/rule/anyOf';

const isPositive: Rule<number> = (value) => value > 0;
const isEven: Rule<number> = (value) => value % 2 === 0;

describe('domain · rule · anyOf', () => {
  it('é atendida quando ao menos uma regra é', () => {
    expect(anyOf([isPositive, isEven])(3)).toBe(true);
    expect(anyOf([isPositive, isEven])(-2)).toBe(true);
  });

  it('não é atendida quando nenhuma é', () => {
    expect(anyOf([isPositive, isEven])(-3)).toBe(false);
  });

  it('sem regras, não é atendida', () => {
    expect(anyOf<number>([])(1)).toBe(false);
  });

  it('para na primeira regra que passa', () => {
    const second = vi.fn<Rule<number>>(() => false);
    anyOf([isPositive, second])(1);
    expect(second).not.toHaveBeenCalled();
  });
});
