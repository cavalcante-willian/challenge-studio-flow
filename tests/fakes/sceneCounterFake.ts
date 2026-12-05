import { type ActionId } from '@/domain/action/ActionId';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type SceneCounter } from '@/domain/ports/SceneCounter';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

/**
 * Uma implementação de `SceneCounter` em memória, só para teste. Guarda as produções cujo total foi
 * pedido, os `ActionId` e os sinais de cancelamento que vieram com elas, na ordem, e responde com
 * `reply`: por padrão, um total zero.
 */
export const sceneCounterFake = (
  reply: (productionId: ProductionId) => Result<TotalCount, SceneGatewayError> = () =>
    success<TotalCount, SceneGatewayError>(aTotalCount(0)),
): SceneCounter & {
  readonly productions: readonly ProductionId[];
  readonly actionIds: readonly ActionId[];
  readonly signals: readonly AbortSignal[];
} => {
  const productions: ProductionId[] = [];
  const actionIds: ActionId[] = [];
  const signals: AbortSignal[] = [];
  return {
    productions,
    actionIds,
    signals,
    count: (productionId, actionId, signal) => {
      productions.push(productionId);
      actionIds.push(actionId);
      signals.push(signal);
      return Promise.resolve(reply(productionId));
    },
  };
};
