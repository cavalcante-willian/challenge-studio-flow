import { type ActionId } from '@/domain/action/ActionId';
import { type SceneFetcher } from '@/domain/ports/SceneFetcher';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

import { aScenePage } from '@tests/support/factories/aScenePage';

/**
 * Uma implementação de `SceneFetcher` em memória, só para teste. Guarda as consultas que recebeu,
 * os `ActionId` e os sinais de cancelamento que vieram com elas, na ordem, e responde com `reply`:
 * por padrão, uma página sem cenas.
 */
export const sceneFetcherFake = (
  reply: (query: ScenePageQuery) => Result<ScenePage, SceneGatewayError> = () =>
    success<ScenePage, SceneGatewayError>(aScenePage()),
): SceneFetcher & {
  readonly queries: readonly ScenePageQuery[];
  readonly actionIds: readonly ActionId[];
  readonly signals: readonly AbortSignal[];
} => {
  const queries: ScenePageQuery[] = [];
  const actionIds: ActionId[] = [];
  const signals: AbortSignal[] = [];
  return {
    queries,
    actionIds,
    signals,
    fetchPage: (query, actionId, signal) => {
      queries.push(query);
      actionIds.push(actionId);
      signals.push(signal);
      return Promise.resolve(reply(query));
    },
  };
};
