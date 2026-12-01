import { type LoadScenes } from '@/application/scene/loadScenes/LoadScenes';
import { type LoadScenesDeps } from '@/application/scene/loadScenes/LoadScenesDeps';
import { scenesLoadFailed } from '@/application/scene/loadScenes/scenesLoadFailed';
import { scenesLoaded } from '@/application/scene/loadScenes/scenesLoaded';
import { newActionId } from '@/domain/action/newActionId';

/** Monta o caso de uso `loadScenes` com as portas de que ele precisa. */
export const createLoadScenes =
  ({ fetcher, log, ids }: LoadScenesDeps): LoadScenes =>
  async (query) => {
    const actionId = newActionId(ids);
    const result = await fetcher.fetchPage(query, actionId);
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (page) => scenesLoaded(log, actionId, query, page),
      (error) => scenesLoadFailed(log, actionId, query, error),
    );
    return result;
  };
