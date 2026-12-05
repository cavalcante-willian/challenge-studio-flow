import { describe, expect, it } from 'vitest';

import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';
import { requireValidMove } from '@/domain/scene/rule/requireValidMove';

import { aSteps } from '@tests/support/factories/aSteps';
import { outcomeOf } from '@tests/support/outcomeOf';

const steps = aSteps();
const request = (from: number, to: number): MoveRequest => ({ steps, from, to });
const resultOf = (move: MoveRequest): unknown => outcomeOf(requireValidMove(move));

describe('domain · scene · rule · requireValidMove', () => {
  it('devolve o próprio pedido quando o destino é a etapa seguinte', () => {
    expect(resultOf(request(2, 3))).toEqual({ value: request(2, 3) });
  });

  it('devolve o próprio pedido quando a cena fica na mesma etapa', () => {
    expect(resultOf(request(4, 4))).toEqual({ value: request(4, 4) });
    expect(resultOf(request(5, 5))).toEqual({ value: request(5, 5) });
  });

  it('devolve InvalidTransition com a origem e o destino quando pula etapa', () => {
    expect(resultOf(request(1, 5))).toEqual({ error: invalidTransitionError(1, 5) });
  });

  it('devolve InvalidTransition quando volta etapa', () => {
    expect(resultOf(request(4, 3))).toEqual({ error: invalidTransitionError(4, 3) });
  });

  it('recusa sair da última etapa', () => {
    expect(resultOf(request(5, 1))).toEqual({ error: invalidTransitionError(5, 1) });
  });
});
