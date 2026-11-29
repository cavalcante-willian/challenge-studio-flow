import { describe, expect, it } from 'vitest';

import { isImmediateNextStep } from '@/domain/scene/rule/isImmediateNextStep';

describe('domain · scene · rule · isImmediateNextStep', () => {
  it('atende o pedido para a etapa seguinte', () => {
    expect(isImmediateNextStep({ from: 3, to: 4 })).toBe(true);
  });

  it('não atende o pedido que pula uma etapa', () => {
    expect(isImmediateNextStep({ from: 1, to: 3 })).toBe(false);
  });

  it('não atende o pedido para voltar nem o de ficar na mesma etapa', () => {
    expect(isImmediateNextStep({ from: 3, to: 2 })).toBe(false);
    expect(isImmediateNextStep({ from: 3, to: 3 })).toBe(false);
  });
});
