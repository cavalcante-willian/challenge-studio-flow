import { type Outcome } from '@/application/async/Outcome';
import { type LoadLatestSceneTotal } from '@/application/scene/loadSceneTotal/LoadLatestSceneTotal';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

type Reply = Outcome<Result<TotalCount, SceneGatewayError>>;

/**
 * Um `LoadLatestSceneTotal` em memória, só para teste. Guarda as produções cujo total foi pedido,
 * na ordem, e responde com `reply`: por padrão, um total zero, concluído.
 */
export const loadSceneTotalFake = (
  reply: (productionId: ProductionId) => Reply = () => ({
    kind: 'completed',
    value: success<TotalCount, SceneGatewayError>(aTotalCount(0)),
  }),
): LoadLatestSceneTotal & { readonly requested: readonly ProductionId[] } => {
  const requested: ProductionId[] = [];
  const load: LoadLatestSceneTotal = (productionId) => {
    requested.push(productionId);
    return Promise.resolve(reply(productionId));
  };
  return Object.assign(load, { requested });
};
