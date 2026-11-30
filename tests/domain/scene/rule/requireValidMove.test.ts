import { describe, expect, it } from 'vitest';

import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';
import { requireValidMove } from '@/domain/scene/rule/requireValidMove';

import { outcomeOf } from '@tests/support/outcomeOf';

const resultOf = (request: MoveRequest): unknown => outcomeOf(requireValidMove(request));

describe('domain · scene · rule · requireValidMove', () => {
  it('devolve o próprio pedido quando o destino é a etapa seguinte', () => {
    expect(resultOf({ from: 2, to: 3 })).toEqual({ value: { from: 2, to: 3 } });
  });

  it('devolve o próprio pedido quando a cena fica na mesma etapa', () => {
    expect(resultOf({ from: 4, to: 4 })).toEqual({ value: { from: 4, to: 4 } });
    expect(resultOf({ from: 5, to: 5 })).toEqual({ value: { from: 5, to: 5 } });
  });

  it('devolve InvalidTransition com a origem e o destino quando pula etapa', () => {
    expect(resultOf({ from: 1, to: 5 })).toEqual({ error: invalidTransitionError(1, 5) });
  });

  it('devolve InvalidTransition quando volta etapa', () => {
    expect(resultOf({ from: 4, to: 3 })).toEqual({ error: invalidTransitionError(4, 3) });
  });

  it('recusa sair da última etapa', () => {
    expect(resultOf({ from: 5, to: 1 })).toEqual({ error: invalidTransitionError(5, 1) });
  });
});
