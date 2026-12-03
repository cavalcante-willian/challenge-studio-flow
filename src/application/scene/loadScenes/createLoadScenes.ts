import { type LoadScenes } from '@/application/scene/loadScenes/LoadScenes';
import { type LoadScenesDeps } from '@/application/scene/loadScenes/LoadScenesDeps';
import { scenesLoadFailed } from '@/application/scene/loadScenes/scenesLoadFailed';
import { scenesLoadSuperseded } from '@/application/scene/loadScenes/scenesLoadSuperseded';
import { scenesLoaded } from '@/application/scene/loadScenes/scenesLoaded';
import { newActionId } from '@/domain/action/newActionId';

/** Monta o caso de uso `loadScenes` com as portas de que ele precisa. */
export const createLoadScenes =
  ({ fetcher, log, ids }: LoadScenesDeps): LoadScenes =>
  async (query, signal) => {
    const actionId = newActionId(ids);
    const result = await fetcher.fetchPage(query, actionId, signal);
    // Um pedido superado não é falha nem sucesso: o resultado dele vai ser descartado, e o que
    // chegou não deve virar evento de erro
    if (signal.aborted) {
      scenesLoadSuperseded(log, actionId, query);
      return result;
    }
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (page) => scenesLoaded(log, actionId, query, page),
      (error) => scenesLoadFailed(log, actionId, query, error),
    );
    return result;
  };
