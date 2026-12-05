import { type LoadSceneTotal } from '@/application/scene/loadSceneTotal/LoadSceneTotal';
import { type LoadSceneTotalDeps } from '@/application/scene/loadSceneTotal/LoadSceneTotalDeps';
import { sceneTotalLoadFailed } from '@/application/scene/loadSceneTotal/sceneTotalLoadFailed';
// editorconfig-checker-disable-next-line
import { sceneTotalLoadSuperseded } from '@/application/scene/loadSceneTotal/sceneTotalLoadSuperseded';
import { sceneTotalLoaded } from '@/application/scene/loadSceneTotal/sceneTotalLoaded';
import { newActionId } from '@/domain/action/newActionId';

/**
 * Cria o caso de uso `loadSceneTotal`: pede ao servidor o total de cenas da produção e registra o
 * resultado. Um pedido superado não é falha nem sucesso: o resultado dele vai ser descartado, e o
 * que chegou não vira evento de erro.
 *
 * @param deps - o contador, o registrador e a fonte de identificadores
 * @returns o caso de uso
 */
export const createLoadSceneTotal =
  ({ counter, log, ids }: LoadSceneTotalDeps): LoadSceneTotal =>
  async (productionId, signal) => {
    const actionId = newActionId(ids);
    const result = await counter.count(productionId, actionId, signal);
    if (signal.aborted) {
      sceneTotalLoadSuperseded(log, actionId, productionId);
      return result;
    }
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (total) => sceneTotalLoaded(log, actionId, productionId, total),
      (error) => sceneTotalLoadFailed(log, actionId, productionId, error),
    );
    return result;
  };
