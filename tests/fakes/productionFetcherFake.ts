import { type ActionId } from '@/domain/action/ActionId';
import { type ProductionFetcher } from '@/domain/ports/ProductionFetcher';
import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';

import { aProduction } from '@tests/support/factories/aProduction';

/**
 * Uma implementação de `ProductionFetcher` em memória, só para teste. Guarda os `ActionId` e os
 * sinais de cancelamento que recebeu, na ordem, e responde com `reply`: por padrão, uma produção.
 */
export const productionFetcherFake = (
  reply: () => Result<readonly Production[], ProductionGatewayError> = () =>
    success<readonly Production[], ProductionGatewayError>([aProduction()]),
): ProductionFetcher & {
  readonly actionIds: readonly ActionId[];
  readonly signals: readonly AbortSignal[];
} => {
  const actionIds: ActionId[] = [];
  const signals: AbortSignal[] = [];
  return {
    actionIds,
    signals,
    fetchAll: (actionId, signal) => {
      actionIds.push(actionId);
      signals.push(signal);
      return Promise.resolve(reply());
    },
  };
};
