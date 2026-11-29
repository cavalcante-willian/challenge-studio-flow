import { describe, expect, expectTypeOf, it } from 'vitest';

import { type DomainError } from '@/domain/errors/DomainError';
import { type InvalidTransition } from '@/domain/errors/ruleViolation/InvalidTransition';
import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';

describe('domain · errors · invalidTransitionError', () => {
  it('guarda a origem e o destino pedidos', () => {
    expect(invalidTransitionError(1, 4)).toMatchObject({ from: 1, to: 4 });
  });

  it('é da categoria violação de regra, com código e mensagem estáveis', () => {
    expect(invalidTransitionError(2, 2)).toEqual({
      category: 'rule-violation',
      kind: 'invalid-transition',
      code: 'SFL-REG-STP-001',
      message: 'Esta cena só pode avançar para a etapa seguinte.',
      fieldErrors: {},
      from: 2,
      to: 2,
    });
  });

  it('o código segue o formato SFL-<CATEGORIA>-<ÁREA>-<SEQUENCIAL>', () => {
    expect(invalidTransitionError(1, 3).code).toMatch(/^SFL-[A-Z]{3}-[A-Z]{3}-\d{3}$/);
  });

  it('é um erro de domínio', () => {
    expectTypeOf(invalidTransitionError(1, 3)).toEqualTypeOf<InvalidTransition>();
    expectTypeOf<InvalidTransition>().toExtend<DomainError>();
  });
});
