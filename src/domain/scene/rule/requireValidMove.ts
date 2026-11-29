import { invalidTransitionError } from '@/domain/errors/ruleViolation/invalidTransitionError';
import { requireThat } from '@/domain/rule/requireThat';
import { isAllowedMove } from '@/domain/scene/rule/isAllowedMove';

/**
 * Confere o pedido de movimento: devolve o próprio pedido se o destino é a mesma etapa ou a
 * seguinte, ou o `InvalidTransition` com a origem e o destino pedidos se não é. É o passo que o
 * movimento de uma cena atravessa antes de qualquer gravação.
 */
export const requireValidMove = requireThat(isAllowedMove, ({ from, to }) =>
  invalidTransitionError(from, to),
);
