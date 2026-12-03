import { type Outcome } from '@/application/async/Outcome';
import { type LoadLatestScenes } from '@/application/scene/loadScenes/LoadLatestScenes';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Result } from '@/domain/result/Result';
import { success } from '@/domain/result/success';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

import { aScenePage } from '@tests/support/factories/aScenePage';

type Reply = Outcome<Result<ScenePage, SceneGatewayError>>;

/**
 * Um `LoadLatestScenes` em memória, só para teste. Guarda as consultas que recebeu, na ordem, e
 * responde com `reply`: por padrão, uma página vazia, concluída.
 */
export const loadScenesFake = (
  reply: (query: ScenePageQuery) => Reply = () => ({
    kind: 'completed',
    value: success<ScenePage, SceneGatewayError>(aScenePage()),
  }),
): LoadLatestScenes & { readonly queries: readonly ScenePageQuery[] } => {
  const queries: ScenePageQuery[] = [];
  const load: LoadLatestScenes = (query) => {
    queries.push(query);
    return Promise.resolve(reply(query));
  };
  return Object.assign(load, { queries });
};
