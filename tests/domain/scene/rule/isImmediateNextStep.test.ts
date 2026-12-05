import { describe, expect, it } from 'vitest';

import { isImmediateNextStep } from '@/domain/scene/rule/isImmediateNextStep';

import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();

describe('domain · scene · rule · isImmediateNextStep', () => {
  it('atende o pedido para a etapa seguinte', () => {
    expect(isImmediateNextStep({ steps, from: 3, to: 4 })).toBe(true);
  });

  it('não atende o pedido que pula uma etapa', () => {
    expect(isImmediateNextStep({ steps, from: 1, to: 3 })).toBe(false);
  });

  it('não atende o pedido para voltar nem o de ficar na mesma etapa', () => {
    expect(isImmediateNextStep({ steps, from: 3, to: 2 })).toBe(false);
    expect(isImmediateNextStep({ steps, from: 3, to: 3 })).toBe(false);
  });

  it('a seguinte é a da lista da produção, e não o id seguinte', () => {
    const reordered = [steps[2], steps[0], steps[1]].flatMap((step) => (step ? [step] : []));
    expect([
      isImmediateNextStep({ steps: reordered, from: 3, to: 1 }),
      isImmediateNextStep({ steps: reordered, from: 3, to: 2 }),
    ]).toEqual([true, false]);
  });
});
